# MongoDB ObjectId Aggregation Type Mismatch Fix

This skill documents a common bug pattern in Mongoose/MongoDB applications where aggregation pipelines fail to match documents due to ObjectId type mismatch.

---

## Problem Pattern

### Symptoms
- MongoDB aggregation queries return empty results despite data existing
- `Transaction.find({ userId: user.id })` works correctly
- `Transaction.aggregate([{ $match: { userId: user.id } }])` returns zero results
- Charts/statistics show "no data" while transaction lists work fine

### Root Cause

**Mongoose's `.find()` method auto-converts string IDs to ObjectIds, but `.aggregate()` does NOT.**

When you use:
```typescript
// This WORKS - Mongoose auto-converts
const results = await Transaction.find({ userId: user.id })

// This FAILS - No auto-conversion in aggregation
const stats = await Transaction.aggregate([
  { $match: { userId: user.id } }  // string vs ObjectId mismatch
])
```

The `user.id` is typically a string like `"507f1f77bcf86cd799439011"`, but the `userId` field in MongoDB is stored as `ObjectId("507f1f77bcf86cd799439011")`.

---

## Detection Checklist

When debugging empty aggregation results:

1. [ ] Verify data exists: `db.collection.countDocuments({ userId: ObjectId("...") })`
2. [ ] Check if `.find()` works with same query
3. [ ] Compare types: `typeof user.id` (string) vs schema definition (ObjectId)
4. [ ] Look for aggregation pipelines using string IDs directly

---

## Solution

### Step 1: Import mongoose

```typescript
import mongoose from 'mongoose'
```

### Step 2: Convert string ID to ObjectId

```typescript
const userObjectId = new mongoose.Types.ObjectId(user.id)
```

### Step 3: Use ObjectId in all aggregation $match clauses

```typescript
// BEFORE (BUG)
const stats = await Transaction.aggregate([
  {
    $match: {
      userId: user.id,  // string - won't match ObjectId
      isTemplate: false
    }
  },
  { $group: { _id: '$type', total: { $sum: '$amount' } } }
])

// AFTER (FIXED)
const userObjectId = new mongoose.Types.ObjectId(user.id)

const stats = await Transaction.aggregate([
  {
    $match: {
      userId: userObjectId,  // ObjectId - matches correctly
      isTemplate: false
    }
  },
  { $group: { _id: '$type', total: { $sum: '$amount' } } }
])
```

---

## Complete Fix Example

### Before (Buggy Code)

```typescript
import { Transaction } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  
  // BUG: All these aggregations use string user.id
  const periodStats = await Transaction.aggregate([
    { $match: { userId: user.id, isTemplate: false } }  // FAILS
  ])
  
  const categoryStats = await Transaction.aggregate([
    { $match: { userId: user.id, isTemplate: false } }  // FAILS
  ])
  
  const monthlyTrend = await Transaction.aggregate([
    { $match: { userId: user.id, isTemplate: false } }  // FAILS
  ])
})
```

### After (Fixed Code)

```typescript
import mongoose from 'mongoose'  // ADD THIS
import { Transaction } from '~/server/models'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  
  // SOLUTION: Convert string to ObjectId once
  const userObjectId = new mongoose.Types.ObjectId(user.id)
  
  // All aggregations now use ObjectId
  const periodStats = await Transaction.aggregate([
    { $match: { userId: userObjectId, isTemplate: false } }  // WORKS
  ])
  
  const categoryStats = await Transaction.aggregate([
    { $match: { userId: userObjectId, isTemplate: false } }  // WORKS
  ])
  
  const monthlyTrend = await Transaction.aggregate([
    { $match: { userId: userObjectId, isTemplate: false } }  // WORKS
  ])
})
```

---

## Prevention Patterns

### Pattern 1: Create a helper function

```typescript
// utils/mongo.ts
import mongoose from 'mongoose'

export function toObjectId(id: string): mongoose.Types.ObjectId {
  return new mongoose.Types.ObjectId(id)
}

// Usage
import { toObjectId } from '~/utils/mongo'

const stats = await Transaction.aggregate([
  { $match: { userId: toObjectId(user.id) } }
])
```

### Pattern 2: Use a typed aggregation wrapper

```typescript
// utils/aggregation.ts
import mongoose from 'mongoose'

interface UserAggregationContext {
  userObjectId: mongoose.Types.ObjectId
  userId: string
}

export function createUserAggregationContext(user: { id: string }): UserAggregationContext {
  return {
    userId: user.id,
    userObjectId: new mongoose.Types.ObjectId(user.id)
  }
}

// Usage
const ctx = createUserAggregationContext(user)
const stats = await Transaction.aggregate([
  { $match: { userId: ctx.userObjectId } }  // Always use ctx.userObjectId in aggregations
])
```

### Pattern 3: Schema-level consistency

When defining your Mongoose schema, be explicit:

```typescript
const TransactionSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  // ...
})
```

---

## Files Commonly Affected

Look for this bug pattern in:

1. **Statistics/Analytics endpoints** - `/api/*/stats`
2. **Report generation** - Any aggregation with `$group`, `$sum`, `$avg`
3. **Dashboard data** - Charts, graphs, summary cards
4. **Search with aggregation** - Text search combined with user filtering

---

## Verification Steps

After applying the fix:

1. **API Test**: 
   ```bash
   curl http://localhost:3000/api/finance/stats
   # Should return non-zero values
   ```

2. **Browser Verification**:
   - Navigate to the affected page
   - Check that charts/stats display actual data
   - Verify API response in Network tab

3. **Database Verification**:
   ```javascript
   // In MongoDB shell
   db.transactions.aggregate([
     { $match: { userId: ObjectId("your-user-id") } },
     { $group: { _id: "$type", total: { $sum: "$amount" } } }
   ])
   ```

---

## Related Issues

- Same pattern affects `$lookup` with string IDs
- Same pattern affects `$graphLookup`
- Similar issues with `$expr` comparisons

---

## Quick Reference

| Operation | String ID Works? | Fix Required? |
|-----------|------------------|---------------|
| `Model.find({ userId: user.id })` | Yes (auto-converts) | No |
| `Model.findOne({ userId: user.id })` | Yes (auto-converts) | No |
| `Model.findById(user.id)` | Yes (auto-converts) | No |
| `Model.aggregate([{ $match: { userId: user.id } }])` | **NO** | **YES** |
| `Model.aggregate([{ $lookup: { localField: 'userId', ... } }])` | **NO** | **YES** |
| Raw MongoDB operations | **NO** | **YES** |

---

## Debugging Commands

```bash
# Check if data exists (replace with actual values)
mongosh --eval "db.transactions.countDocuments({ userId: ObjectId('your-id') })"

# Compare string vs ObjectId query
mongosh --eval "db.transactions.countDocuments({ userId: 'your-id' })"  # Returns 0
mongosh --eval "db.transactions.countDocuments({ userId: ObjectId('your-id') })"  # Returns N

# Check field type in documents
mongosh --eval "db.transactions.findOne({}, { userId: 1 })"
# Output shows: { _id: ObjectId(...), userId: ObjectId(...) }
```

---

## Tags

`mongodb` `mongoose` `aggregation` `objectid` `type-mismatch` `empty-results` `charts` `statistics`
