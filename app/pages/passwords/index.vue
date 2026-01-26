<template>
  <div class="max-w-6xl mx-auto">
    <!-- Web Crypto API 不支持警告 -->
    <div
      v-if="!cryptoSupported"
      class="mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4"
    >
      <div class="flex items-start gap-3">
        <svg
          class="w-6 h-6 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="12"></line>
          <line x1="12" y1="16" x2="12.01" y2="16"></line>
        </svg>
        <div>
          <h3 class="font-semibold text-red-800 dark:text-red-200">浏览器不支持加密功能</h3>
          <p class="text-sm text-red-700 dark:text-red-300 mt-1">
            您的浏览器不支持 Web Crypto API，无法使用密码保险箱的加密功能。请使用现代浏览器（如
            Chrome、Firefox、Safari、Edge）访问此页面。
          </p>
        </div>
      </div>
    </div>

    <div class="mb-6">
      <h1 class="text-2xl font-bold">密码保险箱</h1>
      <p class="text-gray-500 dark:text-gray-400 mt-1">安全存储和管理您的账号密码</p>
    </div>

    <!-- 加载中 -->
    <div v-if="loading" class="flex justify-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>

    <!-- 设置主密码 -->
    <div v-else-if="!status?.hasMasterPassword" class="max-w-md mx-auto">
      <div class="card p-6">
        <div class="text-center mb-6">
          <div
            class="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-4"
          >
            <svg
              class="w-8 h-8 text-blue-600"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
            </svg>
          </div>
          <h2 class="text-xl font-semibold">设置主密码</h2>
          <p class="text-gray-500 dark:text-gray-400 mt-2 text-sm">
            首次使用需要设置主密码来保护您的数据
          </p>
        </div>

        <form class="space-y-4" @submit.prevent="setupMasterPassword">
          <div>
            <label class="label block mb-2">主密码</label>
            <input
              v-model="setupForm.masterPassword"
              type="password"
              class="input w-full"
              placeholder="至少8位字符"
              required
              minlength="8"
            />
          </div>
          <div>
            <label class="label block mb-2">确认密码</label>
            <input
              v-model="setupForm.confirmPassword"
              type="password"
              class="input w-full"
              placeholder="再次输入主密码"
              required
            />
          </div>
          <div v-if="setupError" class="text-red-500 text-sm">{{ setupError }}</div>
          <button
            type="submit"
            class="btn-primary w-full"
            :disabled="setupLoading || !cryptoSupported"
          >
            {{ setupLoading ? '设置中...' : '设置主密码' }}
          </button>
        </form>
      </div>
    </div>

    <!-- 显示恢复码 -->
    <div v-else-if="showRecoveryCode" class="max-w-md mx-auto">
      <div class="card p-6">
        <div class="text-center mb-6">
          <div
            class="w-16 h-16 bg-yellow-100 dark:bg-yellow-900/30 rounded-full flex items-center justify-center mx-auto mb-4"
          >
            <svg
              class="w-8 h-8 text-yellow-600"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path
                d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"
              ></path>
              <line x1="12" y1="9" x2="12" y2="13"></line>
              <line x1="12" y1="17" x2="12.01" y2="17"></line>
            </svg>
          </div>
          <h2 class="text-xl font-semibold text-yellow-600">保存您的恢复码</h2>
          <p class="text-gray-500 dark:text-gray-400 mt-2 text-sm">此码仅显示一次，请妥善保存！</p>
        </div>

        <div class="bg-gray-100 dark:bg-gray-800 rounded-lg p-4 text-center mb-6">
          <code class="text-2xl font-mono font-bold tracking-wider">{{ recoveryCode }}</code>
        </div>

        <div
          class="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mb-6"
        >
          <ul class="text-sm text-yellow-800 dark:text-yellow-200 space-y-1">
            <li>• 如果忘记主密码，需要使用此恢复码重置</li>
            <li>• 请将恢复码保存在安全的地方</li>
            <li>• 关闭此页面后将无法再次查看</li>
          </ul>
        </div>

        <div class="flex gap-3">
          <button class="btn-secondary flex-1" @click="copyRecoveryCode">
            <svg
              class="w-4 h-4 mr-2"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
            </svg>
            复制
          </button>
          <button class="btn-primary flex-1" @click="confirmRecoveryCode">我已保存</button>
        </div>
      </div>
    </div>

    <!-- 解锁界面 -->
    <div v-else-if="!status?.isUnlocked" class="max-w-md mx-auto">
      <div class="card p-6">
        <div class="text-center mb-6">
          <div
            class="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4"
          >
            <svg
              class="w-8 h-8 text-gray-600 dark:text-gray-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg>
          </div>
          <h2 class="text-xl font-semibold">解锁密码保险箱</h2>
          <p class="text-gray-500 dark:text-gray-400 mt-2 text-sm">输入主密码以访问您的密码</p>
        </div>

        <form class="space-y-4" @submit.prevent="unlockVault">
          <div>
            <label class="label block mb-2">主密码</label>
            <input
              v-model="unlockPassword"
              type="password"
              class="input w-full"
              placeholder="输入主密码"
              required
              autofocus
            />
          </div>
          <div v-if="unlockError" class="text-red-500 text-sm">{{ unlockError }}</div>
          <button
            type="submit"
            class="btn-primary w-full"
            :disabled="unlockLoading || !cryptoSupported"
          >
            {{ unlockLoading ? '解锁中...' : '解锁' }}
          </button>
          <div class="text-center">
            <button
              type="button"
              class="text-sm text-blue-600 hover:underline"
              @click="showResetModal = true"
            >
              忘记主密码？使用恢复码重置
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- 密码列表 -->
    <div v-else>
      <!-- 工具栏 -->
      <div class="flex flex-col sm:flex-row gap-4 mb-6">
        <div class="flex-1 flex gap-4">
          <select v-model="selectedCategory" class="input w-48">
            <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
          </select>
          <div class="relative flex-1">
            <input
              v-model="searchQuery"
              type="text"
              class="input w-full pl-10"
              placeholder="搜索密码..."
            />
            <svg
              class="w-5 h-5 absolute left-3 top-2.5 text-gray-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <circle cx="11" cy="11" r="8"></circle>
              <path d="m21 21-4.35-4.35"></path>
            </svg>
          </div>
        </div>
        <button class="btn-primary" :disabled="!cryptoSupported" @click="openAddModal">
          <svg
            class="w-4 h-4 mr-2"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          添加密码
        </button>
      </div>

      <!-- 密码卡片列表 -->
      <div v-if="filteredPasswords.length > 0" class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div
          v-for="item in filteredPasswords"
          :key="item.id"
          class="card p-4 hover:shadow-md transition-shadow"
        >
          <div class="flex items-start justify-between mb-3">
            <div class="flex items-center gap-3">
              <div
                class="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center"
              >
                <span class="text-blue-600 font-semibold">{{
                  item.decrypted?.title?.charAt(0)?.toUpperCase() || '?'
                }}</span>
              </div>
              <div>
                <h3 class="font-medium">{{ item.decrypted?.title || '加载中...' }}</h3>
                <p class="text-sm text-gray-500 dark:text-gray-400">
                  {{ item.decrypted?.username || '' }}
                </p>
              </div>
            </div>
            <span class="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded">{{
              item.category
            }}</span>
          </div>

          <div class="flex gap-2">
            <button
              class="btn-ghost btn-sm flex-1 text-sm"
              title="复制密码"
              :disabled="!cryptoSupported"
              @click="copyPassword(item)"
            >
              <svg
                class="w-4 h-4 mr-1"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
              复制
            </button>
            <button
              class="btn-ghost btn-sm flex-1 text-sm"
              title="编辑"
              :disabled="!cryptoSupported"
              @click="openEditModal(item)"
            >
              <svg
                class="w-4 h-4 mr-1"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
              </svg>
              编辑
            </button>
            <button
              class="btn-ghost btn-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
              title="删除"
              @click="deletePassword(item)"
            >
              <svg
                class="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <polyline points="3 6 5 6 21 6"></polyline>
                <path
                  d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"
                ></path>
              </svg>
            </button>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-else class="text-center py-12">
        <div
          class="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4"
        >
          <svg
            class="w-8 h-8 text-gray-400"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
          </svg>
        </div>
        <h3 class="text-lg font-medium mb-2">还没有密码记录</h3>
        <p class="text-gray-500 dark:text-gray-400 mb-4">点击"添加密码"开始存储您的账号信息</p>
        <button class="btn-primary" :disabled="!cryptoSupported" @click="openAddModal">
          添加密码
        </button>
      </div>
    </div>

    <!-- 添加/编辑模态框 -->
    <Teleport to="body">
      <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/50" @click="closeModal"></div>
        <div
          class="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md p-6 animate-fade-in"
        >
          <h2 class="text-xl font-semibold mb-4">{{ editingItem ? '编辑密码' : '添加密码' }}</h2>

          <form class="space-y-4" @submit.prevent="savePassword">
            <div>
              <label class="label block mb-2">标题 *</label>
              <input
                v-model="form.title"
                type="text"
                class="input w-full"
                placeholder="例如：GitHub"
                required
              />
            </div>
            <div>
              <label class="label block mb-2">用户名/邮箱</label>
              <input
                v-model="form.username"
                type="text"
                class="input w-full"
                placeholder="用户名或邮箱"
              />
            </div>
            <div>
              <label class="label block mb-2">密码 *</label>
              <div class="relative">
                <input
                  v-model="form.password"
                  :type="showFormPassword ? 'text' : 'password'"
                  class="input w-full pr-10"
                  placeholder="密码"
                  required
                />
                <button
                  type="button"
                  class="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                  @click="showFormPassword = !showFormPassword"
                >
                  <svg
                    v-if="showFormPassword"
                    class="w-5 h-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                  >
                    <path
                      d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"
                    ></path>
                    <line x1="1" y1="1" x2="23" y2="23"></line>
                  </svg>
                  <svg
                    v-else
                    class="w-5 h-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                  >
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                  </svg>
                </button>
              </div>
            </div>
            <div>
              <label class="label block mb-2">网址</label>
              <input v-model="form.url" type="url" class="input w-full" placeholder="https://..." />
            </div>
            <div>
              <label class="label block mb-2">分类</label>
              <input
                v-model="form.category"
                type="text"
                class="input w-full"
                placeholder="例如：工作、个人"
              />
            </div>
            <div>
              <label class="label block mb-2">备注</label>
              <textarea
                v-model="form.notes"
                class="input w-full h-20 resize-none"
                placeholder="额外说明..."
              ></textarea>
            </div>

            <div v-if="saveError" class="text-red-500 text-sm">{{ saveError }}</div>

            <div class="flex gap-3 pt-2">
              <button type="button" class="btn-secondary flex-1" @click="closeModal">取消</button>
              <button
                type="submit"
                class="btn-primary flex-1"
                :disabled="saveLoading || !cryptoSupported"
              >
                {{ saveLoading ? '保存中...' : '保存' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>

    <!-- 恢复码重置模态框 -->
    <Teleport to="body">
      <div v-if="showResetModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/50" @click="closeResetModal"></div>
        <div
          class="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md p-6 animate-fade-in"
        >
          <h2 class="text-xl font-semibold mb-4 text-red-600">使用恢复码重置主密码</h2>

          <div
            class="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mb-6"
          >
            <p class="text-sm text-yellow-800 dark:text-yellow-200">
              ⚠️ 警告：重置主密码将删除所有已保存的密码数据，因为它们无法用新密码解密。
            </p>
          </div>

          <form class="space-y-4" @submit.prevent="resetWithRecoveryCode">
            <div>
              <label class="label block mb-2">恢复码</label>
              <input
                v-model="resetForm.recoveryCode"
                type="text"
                class="input w-full font-mono uppercase"
                placeholder="XXXX-XXXX-XXXX-XXXX"
                required
              />
            </div>
            <div>
              <label class="label block mb-2">新主密码</label>
              <input
                v-model="resetForm.newPassword"
                type="password"
                class="input w-full"
                placeholder="至少8位字符"
                required
                minlength="8"
              />
            </div>
            <div>
              <label class="label block mb-2">确认新密码</label>
              <input
                v-model="resetForm.confirmPassword"
                type="password"
                class="input w-full"
                placeholder="再次输入新密码"
                required
              />
            </div>
            <div v-if="resetError" class="text-red-500 text-sm">{{ resetError }}</div>

            <div class="flex gap-3 pt-2">
              <button type="button" class="btn-secondary flex-1" @click="closeResetModal">
                取消
              </button>
              <button
                type="submit"
                class="btn-destructive flex-1"
                :disabled="resetLoading || !cryptoSupported"
              >
                {{ resetLoading ? '重置中...' : '重置主密码' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { encrypt, decrypt } from '~/utils/crypto'

definePageMeta({
  layout: 'default'
})

const toast = useToast()
const { confirm } = useConfirm()

interface PasswordItem {
  id: string
  encryptedData: string
  iv: string
  salt: string
  category: string
  createdAt: string
  updatedAt: string
  decrypted?: {
    title: string
    username: string
    password: string
    url: string
    notes: string
  }
}

interface FetchPasswordsResponse {
  passwords: PasswordItem[]
  categories: string[]
}

const loading = ref(true)
const cryptoSupported = ref(true)
const status = ref<{ hasMasterPassword: boolean; isUnlocked: boolean } | null>(null)
const passwords = ref<PasswordItem[]>([])
const categories = ref<string[]>(['全部'])
const selectedCategory = ref('全部')
const searchQuery = ref('')
const masterPassword = ref('')

// 设置主密码
const setupForm = reactive({
  masterPassword: '',
  confirmPassword: ''
})
const setupLoading = ref(false)
const setupError = ref('')
const recoveryCode = ref('')
const showRecoveryCode = ref(false)

// 解锁
const unlockPassword = ref('')
const unlockLoading = ref(false)
const unlockError = ref('')

// 恢复码重置
const showResetModal = ref(false)
const resetForm = reactive({
  recoveryCode: '',
  newPassword: '',
  confirmPassword: ''
})
const resetLoading = ref(false)
const resetError = ref('')

// 模态框
const showModal = ref(false)
const editingItem = ref<PasswordItem | null>(null)
const form = reactive({
  title: '',
  username: '',
  password: '',
  url: '',
  category: '',
  notes: ''
})
const showFormPassword = ref(false)
const saveLoading = ref(false)
const saveError = ref('')

// 获取状态
async function fetchStatus() {
  try {
    const data = await $fetch('/api/passwords/status')
    status.value = data
  } catch (error) {
    console.error('获取状态失败:', error)
  } finally {
    loading.value = false
  }
}

// 设置主密码
async function setupMasterPassword() {
  if (setupForm.masterPassword !== setupForm.confirmPassword) {
    setupError.value = '两次输入的密码不一致'
    return
  }
  if (setupForm.masterPassword.length < 8) {
    setupError.value = '主密码长度至少8位'
    return
  }

  setupLoading.value = true
  setupError.value = ''

  try {
    const result = await $fetch('/api/passwords/setup', {
      method: 'POST',
      body: {
        masterPassword: setupForm.masterPassword,
        confirmPassword: setupForm.confirmPassword
      }
    })

    recoveryCode.value = result.recoveryCode
    masterPassword.value = setupForm.masterPassword
    showRecoveryCode.value = true
  } catch (error: unknown) {
    setupError.value = (error as { data?: { message?: string } })?.data?.message || '设置失败'
  } finally {
    setupLoading.value = false
  }
}

// 复制恢复码
async function copyRecoveryCode() {
  try {
    await navigator.clipboard.writeText(recoveryCode.value.replace(/-/g, ''))
    toast.success('恢复码已复制到剪贴板')
  } catch {
    toast.error('复制失败')
  }
}

// 确认已保存恢复码
function confirmRecoveryCode() {
  showRecoveryCode.value = false
  status.value = { hasMasterPassword: true, isUnlocked: true }
  fetchPasswords()
}

// 解锁
async function unlockVault() {
  unlockLoading.value = true
  unlockError.value = ''

  try {
    await $fetch('/api/passwords/unlock', {
      method: 'POST',
      body: { masterPassword: unlockPassword.value }
    })

    masterPassword.value = unlockPassword.value
    status.value = { ...status.value!, isUnlocked: true }
    await fetchPasswords()
  } catch (error: unknown) {
    unlockError.value = (error as { data?: { message?: string } })?.data?.message || '解锁失败'
  } finally {
    unlockLoading.value = false
  }
}

// 恢复码重置功能
function closeResetModal() {
  showResetModal.value = false
  resetForm.recoveryCode = ''
  resetForm.newPassword = ''
  resetForm.confirmPassword = ''
  resetError.value = ''
}

async function resetWithRecoveryCode() {
  if (resetForm.newPassword !== resetForm.confirmPassword) {
    resetError.value = '两次输入的密码不一致'
    return
  }
  if (resetForm.newPassword.length < 8) {
    resetError.value = '新密码长度至少8位'
    return
  }

  resetLoading.value = true
  resetError.value = ''

  try {
    const result = await $fetch('/api/passwords/reset', {
      method: 'POST',
      body: {
        recoveryCode: resetForm.recoveryCode,
        newMasterPassword: resetForm.newPassword,
        confirmPassword: resetForm.confirmPassword
      }
    })

    closeResetModal()
    masterPassword.value = resetForm.newPassword
    recoveryCode.value = result.recoveryCode
    showRecoveryCode.value = true
    status.value = { hasMasterPassword: true, isUnlocked: true }
  } catch (error: unknown) {
    resetError.value = (error as { data?: { message?: string } })?.data?.message || '重置失败'
  } finally {
    resetLoading.value = false
  }
}

// 获取密码列表
async function fetchPasswords() {
  try {
    const data = await $fetch<FetchPasswordsResponse>('/api/passwords', {
      query: { category: selectedCategory.value }
    })

    categories.value = data.categories
    passwords.value = data.passwords

    // 解密所有密码
    for (const item of passwords.value) {
      try {
        const decryptedJson = await decrypt(
          item.encryptedData,
          item.iv,
          item.salt,
          masterPassword.value
        )
        item.decrypted = JSON.parse(decryptedJson)
      } catch {
        console.error('解密失败:', item.id)
      }
    }
  } catch (error) {
    console.error('获取密码列表失败:', error)
  }
}

// 过滤密码
const filteredPasswords = computed(() => {
  if (!searchQuery.value) return passwords.value
  const query = searchQuery.value.toLowerCase()
  return passwords.value.filter((item) => {
    const title = item.decrypted?.title?.toLowerCase() || ''
    const username = item.decrypted?.username?.toLowerCase() || ''
    return title.includes(query) || username.includes(query)
  })
})

// 打开添加模态框
function openAddModal() {
  editingItem.value = null
  Object.assign(form, {
    title: '',
    username: '',
    password: '',
    url: '',
    category: '',
    notes: ''
  })
  showFormPassword.value = false
  saveError.value = ''
  showModal.value = true
}

// 打开编辑模态框
function openEditModal(item: PasswordItem) {
  editingItem.value = item
  Object.assign(form, {
    title: item.decrypted?.title || '',
    username: item.decrypted?.username || '',
    password: item.decrypted?.password || '',
    url: item.decrypted?.url || '',
    category: item.category || '',
    notes: item.decrypted?.notes || ''
  })
  showFormPassword.value = false
  saveError.value = ''
  showModal.value = true
}

// 关闭模态框
function closeModal() {
  showModal.value = false
  editingItem.value = null
}

// 保存密码
async function savePassword() {
  if (!form.title || !form.password) {
    saveError.value = '请填写标题和密码'
    return
  }

  saveLoading.value = true
  saveError.value = ''

  try {
    const dataToEncrypt = JSON.stringify({
      title: form.title,
      username: form.username,
      password: form.password,
      url: form.url,
      notes: form.notes
    })

    const encrypted = await encrypt(dataToEncrypt, masterPassword.value)

    if (editingItem.value) {
      await $fetch(`/api/passwords/${editingItem.value.id}`, {
        method: 'PUT',
        body: {
          ...encrypted,
          category: form.category || '默认'
        }
      })
    } else {
      await $fetch('/api/passwords', {
        method: 'POST',
        body: {
          ...encrypted,
          category: form.category || '默认'
        }
      })
    }

    closeModal()
    await fetchPasswords()
  } catch (error: unknown) {
    saveError.value = (error as { data?: { message?: string } })?.data?.message || '保存失败'
  } finally {
    saveLoading.value = false
  }
}

// 复制密码
async function copyPassword(item: PasswordItem) {
  if (item.decrypted?.password) {
    try {
      await navigator.clipboard.writeText(item.decrypted.password)
      toast.success('密码已复制到剪贴板')
    } catch {
      toast.error('复制失败')
    }
  }
}

// 删除密码
async function deletePassword(item: PasswordItem) {
  const ok = await confirm({
    title: '确定删除此密码?',
    message: item.decrypted?.title || '此密码',
    confirmText: '删除',
    cancelText: '取消',
    variant: 'danger'
  })

  if (!ok) {
    return
  }

  try {
    await $fetch(`/api/passwords/${item.id}`, { method: 'DELETE' })
    await fetchPasswords()
  } catch (error) {
    console.error('删除失败:', error)
    toast.error('删除失败')
  }
}

// 监听分类变化
watch(selectedCategory, () => {
  if (status.value?.isUnlocked) {
    fetchPasswords()
  }
})

onMounted(() => {
  // 检查 Web Crypto API 是否可用
  if (!window.crypto?.subtle) {
    cryptoSupported.value = false
  }
  fetchStatus()
})
</script>
