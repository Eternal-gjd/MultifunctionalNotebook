<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200"
  >
    <div
      class="bg-background rounded-xl shadow-xl w-full max-w-md overflow-hidden border animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]"
      @click.stop
    >
      <!-- Header -->
      <div class="px-6 py-4 border-b flex justify-between items-center bg-muted/30">
        <h3 class="font-semibold text-lg">交易模板</h3>
        <button class="text-muted-foreground hover:text-foreground" @click="$emit('close')">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>

      <!-- Toolbar -->
      <div class="px-6 py-3 border-b bg-muted/10 flex justify-between items-center">
        <button
          class="text-xs font-medium flex items-center gap-1 text-primary hover:text-primary/80 transition-colors"
          @click="createFolder"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path
              d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"
            />
          </svg>
          新建文件夹
        </button>
        <span class="text-xs text-muted-foreground">{{ templates.length }} 个模板</span>
      </div>

      <!-- Content -->
      <div class="flex-1 overflow-y-auto p-6 space-y-4">
        <div v-if="loading" class="text-center py-4 text-muted-foreground">加载中...</div>

        <div
          v-else-if="templates.length === 0 && availableFolders.length === 0"
          class="text-center py-10 text-muted-foreground"
        >
          <div
            class="w-16 h-16 mx-auto mb-4 rounded-full bg-muted/50 flex items-center justify-center"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="text-muted-foreground/60"
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
              <line x1="16" y1="13" x2="8" y2="13"></line>
              <line x1="16" y1="17" x2="8" y2="17"></line>
              <polyline points="10 9 9 9 8 9"></polyline>
            </svg>
          </div>
          <p class="font-medium text-foreground mb-1">暂无模板</p>
          <p class="text-sm text-muted-foreground/80 max-w-[240px] mx-auto">
            在记账时勾选「设为模板」即可将常用交易保存为模板，方便快速记账
          </p>
        </div>

        <template v-else>
          <!-- Folders -->
          <div v-for="folder in sortedFolders" :key="folder.name" class="space-y-1">
            <!-- Folder Header -->
            <div
              class="flex items-center justify-between group py-2 px-2 hover:bg-muted/50 rounded-lg cursor-pointer select-none"
              @click="toggleFolder(folder.name)"
            >
              <div class="flex items-center gap-2 flex-1 min-w-0">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  class="text-muted-foreground transition-transform duration-200"
                  :class="collapsedFolders.has(folder.name) ? '-rotate-90' : 'rotate-0'"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>

                <!-- Folder Name Edit Mode -->
                <div
                  v-if="editingFolder === folder.name"
                  class="flex items-center gap-2 flex-1"
                  @click.stop
                >
                  <input
                    ref="folderInputRef"
                    v-model="editFolderName"
                    class="h-7 text-sm px-2 rounded border bg-background w-full max-w-[150px]"
                    @keyup.enter="saveFolderRename(folder.name)"
                    @keyup.esc="cancelFolderEdit"
                    @blur="saveFolderRename(folder.name)"
                  />
                </div>
                <!-- Folder Name Display Mode -->
                <div v-else class="flex items-center gap-2 font-medium text-sm">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    class="text-sky-500 fill-sky-500/10"
                  >
                    <path
                      d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"
                    />
                  </svg>
                  <span>{{ folder.name === 'uncategorized' ? '未分类' : folder.name }}</span>
                  <span class="text-xs text-muted-foreground font-normal"
                    >({{ folder.templates.length }})</span
                  >
                </div>
              </div>

              <!-- Folder Actions -->
              <div
                class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                @click.stop
              >
                <button
                  v-if="folder.name !== 'uncategorized'"
                  class="p-1.5 text-muted-foreground hover:text-primary transition-colors"
                  title="重命名"
                  @click="startFolderEdit(folder.name)"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
                  </svg>
                </button>
                <button
                  v-if="folder.name !== 'uncategorized' && folder.templates.length === 0"
                  class="p-1.5 text-muted-foreground hover:text-red-500 transition-colors"
                  title="删除空文件夹"
                  @click="deleteFolder(folder.name)"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path d="M3 6h18" />
                    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                  </svg>
                </button>
              </div>
            </div>

            <!-- Templates List -->
            <div
              v-show="!collapsedFolders.has(folder.name)"
              class="pl-4 space-y-2 border-l-2 border-muted ml-3"
            >
              <div
                v-if="folder.templates.length === 0"
                class="text-xs text-muted-foreground py-1 px-2 italic"
              >
                (空文件夹)
              </div>

              <div
                v-for="t in folder.templates"
                :key="t.id"
                class="group rounded-lg border bg-card hover:bg-muted/50 transition-all duration-200"
                :class="editingId === t.id ? 'ring-2 ring-primary/20 border-primary' : ''"
              >
                <!-- Edit Mode -->
                <div v-if="editingId === t.id" class="p-3 space-y-3">
                  <div class="space-y-2">
                    <label class="text-xs font-medium text-muted-foreground">名称</label>
                    <input
                      v-model="editForm.templateName"
                      type="text"
                      class="w-full px-2 py-1.5 text-sm rounded border bg-background focus:outline-none focus:border-primary"
                      placeholder="模板名称"
                    />
                  </div>
                  <div class="space-y-2">
                    <label class="text-xs font-medium text-muted-foreground">文件夹</label>
                    <select
                      v-model="editForm.templateFolder"
                      class="w-full px-2 py-1.5 text-sm rounded border bg-background focus:outline-none focus:border-primary"
                    >
                      <option value="">未分类</option>
                      <option v-for="f in availableFolders" :key="f" :value="f">{{ f }}</option>
                    </select>
                  </div>
                  <div class="flex justify-end gap-2 pt-1">
                    <button
                      class="px-2 py-1 text-xs border rounded hover:bg-muted"
                      @click="cancelEdit"
                    >
                      取消
                    </button>
                    <button
                      class="px-2 py-1 text-xs bg-primary text-primary-foreground rounded hover:bg-primary/90"
                      @click="saveTemplate(t.id)"
                    >
                      保存
                    </button>
                  </div>
                </div>

                <!-- View Mode -->
                <div v-else class="p-3 flex items-center justify-between">
                  <div class="min-w-0 flex-1 mr-2">
                    <div class="font-medium truncate text-sm flex items-center gap-2">
                      {{ t.templateName || t.category }}
                    </div>
                    <div class="text-xs text-muted-foreground flex flex-wrap gap-2 mt-1">
                      <span
                        :class="t.type === 'income' ? 'text-emerald-600' : 'text-red-600'"
                        class="font-medium bg-muted/50 px-1.5 rounded"
                      >
                        {{ t.type === 'income' ? '收入' : '支出' }}
                      </span>
                      <span class="font-mono">¥{{ t.amount }}</span>
                      <span class="bg-muted/50 px-1.5 rounded">{{ t.category }}</span>
                      <span
                        v-if="t.description"
                        class="truncate max-w-[100px] opacity-75 border-l pl-2"
                        >{{ t.description }}</span
                      >
                    </div>
                  </div>
                  <div class="flex gap-1 shrink-0">
                    <button
                      class="p-1.5 text-muted-foreground hover:text-primary transition-colors opacity-0 group-hover:opacity-100"
                      title="编辑"
                      @click="openEditModal(t)"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      >
                        <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
                      </svg>
                    </button>
                    <button
                      class="p-1.5 text-muted-foreground hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                      title="删除"
                      @click="deleteTemplate(t.id)"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      >
                        <path d="M3 6h18" />
                        <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                        <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                      </svg>
                    </button>
                    <div class="w-px h-4 bg-border mx-1 self-center"></div>
                    <button
                      class="text-xs bg-primary text-primary-foreground px-3 py-1.5 rounded-md hover:bg-primary/90 shadow-sm transition-all active:scale-95"
                      @click="$emit('use', t)"
                    >
                      使用
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>

  <!-- Template Edit Modal -->
  <div
    v-if="showEditModal"
    class="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200"
    @click.self="closeEditModal"
  >
    <div
      class="bg-background rounded-xl shadow-xl w-full max-w-2xl overflow-hidden border animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]"
      @click.stop
    >
      <!-- Header -->
      <div class="px-6 py-4 border-b flex justify-between items-center bg-muted/30 shrink-0">
        <h3 class="font-semibold text-lg">编辑模板</h3>
        <button class="text-muted-foreground hover:text-foreground" @click="closeEditModal">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
      <!-- Form content -->
      <div class="flex-1 overflow-y-auto p-8 space-y-6">
        <!-- 模板信息区域 - 突出显示 -->
        <div class="bg-gradient-to-br from-primary/5 to-primary/10 border-2 border-primary/20 rounded-2xl p-6 space-y-5 shadow-sm">
          <div class="flex items-center gap-2.5 text-primary font-semibold">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
            </svg>
            <span class="text-base">模板信息</span>
          </div>
          
          <div class="grid grid-cols-2 gap-5">
            <!-- Template Name -->
            <div class="col-span-2">
              <label class="block text-sm font-semibold mb-2 text-foreground">
                模板名称 <span class="text-red-500 text-base">*</span>
              </label>
              <input
                v-model="fullEditForm.templateName"
                type="text"
                class="w-full px-4 py-3 rounded-xl border-2 border-primary/30 bg-background focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary text-base font-medium transition-all"
                placeholder="例如：每月房租"
              />
            </div>
            
            <!-- Template Folder -->
            <div class="relative col-span-2">
              <label class="block text-sm font-semibold mb-2 text-foreground">模板文件夹</label>
              <button
                type="button"
                class="w-full px-4 py-3 rounded-xl border-2 border-primary/30 bg-background text-left flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all hover:border-primary/50"
                @click="showFolderDropdown = !showFolderDropdown"
              >
                <div class="flex items-center gap-2.5">
                  <svg class="w-5 h-5 text-primary/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"></path>
                  </svg>
                  <span v-if="fullEditForm.templateFolder" class="truncate font-medium">{{ fullEditForm.templateFolder }}</span>
                  <span v-else class="text-muted-foreground">未分类</span>
                </div>
                <svg class="w-5 h-5 opacity-50 transition-transform" :class="{ 'rotate-180': showFolderDropdown }" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                </svg>
              </button>
              <div
                v-if="showFolderDropdown"
                class="absolute z-20 w-full mt-2 bg-background border-2 rounded-xl shadow-xl max-h-60 overflow-y-auto p-1.5 animate-in zoom-in-95 duration-100"
              >
                <!-- 未分类选项 -->
                <button
                  type="button"
                  class="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm rounded-lg hover:bg-primary/10 text-left transition-colors"
                  @click="fullEditForm.templateFolder = ''; showFolderDropdown = false"
                >
                  <span class="text-muted-foreground font-medium">未分类</span>
                </button>
                <!-- 已有文件夹 -->
                <button
                  v-for="folder in availableFolders"
                  :key="folder"
                  type="button"
                  class="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm rounded-lg hover:bg-primary/10 text-left transition-colors"
                  @click="fullEditForm.templateFolder = folder; showFolderDropdown = false"
                >
                  <svg class="w-4 h-4 text-primary/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"></path>
                  </svg>
                  <span class="font-medium">{{ folder }}</span>
                </button>
              </div>
              <div
                v-if="showFolderDropdown"
                class="fixed inset-0 z-10"
                @click="showFolderDropdown = false"
              ></div>
            </div>
          </div>
        </div>

        <!-- 分隔线 -->
        <div class="flex items-center gap-4">
          <div class="flex-1 h-px bg-gradient-to-r from-transparent via-border to-transparent"></div>
          <span class="text-sm font-medium text-muted-foreground px-3 py-1 bg-muted/50 rounded-full">交易详情</span>
          <div class="flex-1 h-px bg-gradient-to-r from-transparent via-border to-transparent"></div>
        </div>

        <!-- Type Switcher -->
        <div class="grid grid-cols-2 gap-3 bg-muted/50 p-1.5 rounded-xl">
          <button
            type="button"
            :class="`py-3 text-base font-semibold rounded-lg transition-all ${fullEditForm.type === 'expense' ? 'bg-background shadow-md text-red-600 scale-[1.02]' : 'text-muted-foreground hover:text-foreground hover:bg-background/50'}`"
            @click="fullEditForm.type = 'expense'; fullEditForm.category = ''"
          >
            <div class="flex items-center justify-center gap-2">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"></path>
              </svg>
              支出
            </div>
          </button>
          <button
            type="button"
            :class="`py-3 text-base font-semibold rounded-lg transition-all ${fullEditForm.type === 'income' ? 'bg-background shadow-md text-emerald-600 scale-[1.02]' : 'text-muted-foreground hover:text-foreground hover:bg-background/50'}`"
            @click="fullEditForm.type = 'income'; fullEditForm.category = ''"
          >
            <div class="flex items-center justify-center gap-2">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
              收入
            </div>
          </button>
        </div>

        <!-- 两列布局 -->
        <div class="grid grid-cols-2 gap-6">
          <!-- Amount -->
          <div class="col-span-2">
            <label class="block text-sm font-semibold mb-2">金额 <span class="text-red-500">*</span></label>
            <div class="relative">
              <span class="absolute left-4 top-3.5 text-muted-foreground font-semibold text-lg">¥</span>
              <input
                v-model="fullEditForm.amount"
                type="number"
                step="0.01"
                class="w-full pl-10 pr-4 py-3 rounded-xl border-2 bg-background focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary text-lg font-semibold transition-all"
                placeholder="0.00"
              />
            </div>
          </div>

          <!-- Category -->
          <div class="relative">
            <label class="block text-sm font-semibold mb-2">分类 <span class="text-red-500">*</span></label>
            <button
              type="button"
              class="w-full px-4 py-3 rounded-xl border-2 bg-background text-left flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all hover:border-primary/30"
              @click="showCategoryDropdown = !showCategoryDropdown"
            >
              <div v-if="fullEditForm.category" class="flex items-center gap-2.5">
                <div
                  class="w-4 h-4 rounded-full ring-2 ring-offset-2 ring-offset-background"
                  :style="{ backgroundColor: getEditCategoryColor(fullEditForm.category), ringColor: getEditCategoryColor(fullEditForm.category) + '40' }"
                ></div>
                <span class="truncate font-medium">{{ fullEditForm.category }}</span>
              </div>
              <span v-else class="text-muted-foreground">选择分类</span>
              <svg class="w-5 h-5 opacity-50 transition-transform" :class="{ 'rotate-180': showCategoryDropdown }" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
              </svg>
            </button>
            <div
              v-if="showCategoryDropdown"
              class="absolute z-20 w-full mt-2 bg-background border-2 rounded-xl shadow-xl max-h-60 overflow-y-auto p-1.5 animate-in zoom-in-95 duration-100"
            >
              <button
                v-for="c in editAvailableCategories"
                :key="c.id"
                type="button"
                class="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm rounded-lg hover:bg-primary/10 text-left transition-colors"
                @click="fullEditForm.category = c.name; showCategoryDropdown = false"
              >
                <div class="w-4 h-4 rounded-full" :style="{ backgroundColor: c.color }"></div>
                <span class="font-medium">{{ c.name }}</span>
              </button>
              <div
                v-if="editAvailableCategories.length === 0"
                class="px-3 py-3 text-sm text-muted-foreground text-center"
              >
                暂无{{ fullEditForm.type === 'expense' ? '支出' : '收入' }}分类
              </div>
            </div>
            <div
              v-if="showCategoryDropdown"
              class="fixed inset-0 z-10"
              @click="showCategoryDropdown = false"
            ></div>
          </div>

          <!-- Account -->
          <div class="relative">
            <label class="block text-sm font-semibold mb-2">账户</label>
            <button
              type="button"
              class="w-full px-4 py-3 rounded-xl border-2 bg-background text-left flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all hover:border-primary/30"
              @click="showAccountDropdown = !showAccountDropdown"
            >
              <span v-if="fullEditForm.account" class="truncate font-medium">{{ fullEditForm.account }}</span>
              <span v-else class="text-muted-foreground">选择账户</span>
              <svg class="w-5 h-5 opacity-50 transition-transform" :class="{ 'rotate-180': showAccountDropdown }" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
              </svg>
            </button>
            <div
              v-if="showAccountDropdown"
              class="absolute z-20 w-full mt-2 bg-background border-2 rounded-xl shadow-xl max-h-60 overflow-y-auto p-1.5 animate-in zoom-in-95 duration-100"
            >
              <button
                v-for="acc in editAccounts"
                :key="acc.id"
                type="button"
                class="w-full flex items-center justify-between px-3 py-2.5 text-sm rounded-lg hover:bg-primary/10 text-left transition-colors"
                @click="fullEditForm.account = acc.name; showAccountDropdown = false"
              >
                <span class="font-medium">{{ acc.name }}</span>
                <span class="text-xs text-muted-foreground font-semibold">¥{{ acc.balance?.toFixed(2) || '0.00' }}</span>
              </button>
              <div
                v-if="editAccounts.length === 0"
                class="px-3 py-3 text-sm text-muted-foreground text-center"
              >
                无可用账户
              </div>
            </div>
            <div
              v-if="showAccountDropdown"
              class="fixed inset-0 z-10"
              @click="showAccountDropdown = false"
            ></div>
          </div>

          <!-- Date -->
          <div class="col-span-2">
            <label class="block text-sm font-semibold mb-2">日期</label>
            <input
              v-model="fullEditForm.date"
              type="datetime-local"
              class="w-full px-4 py-3 rounded-xl border-2 bg-background focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>

          <!-- Description -->
          <div class="col-span-2">
            <label class="block text-sm font-semibold mb-2">备注</label>
            <textarea
              v-model="fullEditForm.description"
              rows="3"
              class="w-full px-4 py-3 rounded-xl border-2 bg-background focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none transition-all"
              placeholder="添加备注..."
            ></textarea>
          </div>

          <!-- Tags -->
          <div class="col-span-2">
            <label class="block text-sm font-semibold mb-2">标签</label>
            <div
              class="flex flex-wrap gap-2 p-3 border-2 rounded-xl bg-background focus-within:ring-2 focus-within:ring-primary/50 min-h-[52px] transition-all"
            >
              <span
                v-for="(tag, index) in fullEditForm.tags"
                :key="index"
                class="bg-primary/10 text-primary px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1.5 hover:bg-primary/20 transition-colors"
              >
                {{ tag }}
                <button
                  type="button"
                  class="hover:text-primary/80 flex items-center justify-center w-4 h-4 rounded-full hover:bg-primary/30 transition-colors"
                  @click="removeEditTag(index)"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </svg>
                </button>
              </span>
              <input
                v-model="tagInput"
                type="text"
                placeholder="输入标签..."
                class="flex-1 bg-transparent focus:outline-none min-w-[120px] text-sm py-1"
                @keydown.enter.prevent="addEditTag"
                @keydown.tab.prevent="addEditTag"
                @keydown.,.prevent="addEditTag"
                @keydown.backspace="handleEditBackspace"
              />
            </div>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="pt-4 flex gap-4">
          <button
            type="button"
            class="flex-1 py-3.5 border-2 rounded-xl hover:bg-muted transition-all font-semibold text-base hover:border-primary/30"
            @click="closeEditModal"
          >
            取消
          </button>
          <button
            type="button"
            class="flex-1 py-3.5 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-all font-semibold text-base shadow-lg hover:shadow-xl hover:scale-[1.02]"
            @click="saveEditModal"
          >
            <div class="flex items-center justify-center gap-2">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
              </svg>
              保存模板
            </div>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, nextTick } from 'vue'

interface Template {
  id: string
  type: 'income' | 'expense'
  amount: number
  category: string
  account: string
  description: string
  tags: string[]
  templateName: string
  templateFolder: string
  date?: string
}

const props = defineProps<{
  isOpen: boolean
}>()

const emit = defineEmits(['close', 'use'])

const toast = useToast()
const { confirm } = useConfirm()

const templates = ref<Template[]>([])
const loading = ref(false)
const customFolders = ref<string[]>([])
const collapsedFolders = ref(new Set<string>())

// Editing State
const editingId = ref<string | null>(null)
const editForm = ref({
  templateName: '',
  templateFolder: ''
})

// 完整编辑弹窗状态
const showEditModal = ref(false)
const editingTemplate = ref<Template | null>(null)
const fullEditForm = ref({
  templateName: '',
  templateFolder: '',
  type: 'expense' as 'income' | 'expense',
  amount: 0,
  category: '',
  account: '默认账户',
  description: '',
  tags: [] as string[],
  date: ''
})

// 分类和账户数据
const editCategories = ref<any[]>([])
const editAccounts = ref<any[]>([])

// 下拉菜单状态
const showCategoryDropdown = ref(false)
const showAccountDropdown = ref(false)
const showFolderDropdown = ref(false)
const tagInput = ref('')

// 编辑弹窗辅助函数
async function fetchEditCategories() {
  try {
    const data = await $fetch<{ categories: any[] }>('/api/finance/categories')
    editCategories.value = data.categories || []
  } catch (e) {
    console.error('Failed to load categories', e)
  }
}

async function fetchEditAccounts() {
  try {
    const data = await $fetch<{ accounts: any[] }>('/api/finance/accounts')
    editAccounts.value = data.accounts || []
  } catch (e) {
    console.error('Failed to load accounts', e)
  }
}

const editAvailableCategories = computed(() => {
  return editCategories.value.filter((c) => c.type === fullEditForm.value.type || c.type === 'both')
})

function getEditCategoryColor(name: string) {
  const cat = editCategories.value.find((c) => c.name === name)
  return cat ? cat.color : '#94a3b8'
}

function addEditTag() {
  const val = tagInput.value.trim()
  if (val && !fullEditForm.value.tags.includes(val)) {
    fullEditForm.value.tags.push(val)
  }
  tagInput.value = ''
}

function removeEditTag(index: number) {
  fullEditForm.value.tags.splice(index, 1)
}

function handleEditBackspace(_e: KeyboardEvent) {
  if (!tagInput.value && fullEditForm.value.tags.length > 0) {
    fullEditForm.value.tags.pop()
  }
}

// 保存编辑弹窗
async function saveEditModal() {
  if (!editingTemplate.value) return

  // 验证
  if (!fullEditForm.value.category) {
    toast.error('请选择分类')
    return
  }
  if (fullEditForm.value.amount <= 0) {
    toast.error('金额必须大于0')
    return
  }

  try {
    await $fetch(`/api/finance/transactions/${editingTemplate.value.id}`, {
      method: 'PUT',
      body: {
        type: fullEditForm.value.type,
        amount: Number(fullEditForm.value.amount),
        category: fullEditForm.value.category,
        account: fullEditForm.value.account,
        description: fullEditForm.value.description,
        tags: fullEditForm.value.tags,
        date: fullEditForm.value.date ? new Date(fullEditForm.value.date).toISOString() : undefined,
        templateName: fullEditForm.value.templateName,
        templateFolder: fullEditForm.value.templateFolder
      }
    })

    // 更新本地数据
    const t = templates.value.find((t) => t.id === editingTemplate.value!.id)
    if (t) {
      t.type = fullEditForm.value.type
      t.amount = fullEditForm.value.amount
      t.category = fullEditForm.value.category
      t.account = fullEditForm.value.account
      t.description = fullEditForm.value.description
      t.tags = [...fullEditForm.value.tags]
      t.templateName = fullEditForm.value.templateName
      t.templateFolder = fullEditForm.value.templateFolder
    }

    closeEditModal()
    toast.success('模板已更新')
  } catch (e) {
    toast.error('更新失败')
  }
}

// Folder Editing State
const editingFolder = ref<string | null>(null)
const editFolderName = ref('')
const folderInputRef = ref<HTMLInputElement | null>(null)

// Derived
const availableFolders = computed(() => {
  const folders = new Set<string>(customFolders.value)
  templates.value.forEach((t) => {
    if (t.templateFolder) folders.add(t.templateFolder)
  })
  return Array.from(folders).sort()
})

const sortedFolders = computed(() => {
  const groups: Record<string, Template[]> = {}

  // Initialize all folders with empty arrays
  availableFolders.value.forEach((f) => {
    groups[f] = []
  })
  groups['uncategorized'] = []

  // Group templates
  templates.value.forEach((t) => {
    const folder = t.templateFolder || 'uncategorized'
    if (!groups[folder]) groups[folder] = []
    groups[folder].push(t)
  })

  // Convert to array and filter
  const result = Object.entries(groups)
    .map(([name, items]) => ({
      name,
      templates: items
    }))
    .filter((folder) => {
      // Always show folders with templates
      if (folder.templates.length > 0) return true
      // Show user-created folders even if empty
      if (folder.name !== 'uncategorized') return true
      // Hide empty uncategorized
      return false
    })

  // Sort: Folders alphabetically, Uncategorized last
  return result.sort((a, b) => {
    if (a.name === 'uncategorized') return 1
    if (b.name === 'uncategorized') return -1
    return a.name.localeCompare(b.name, 'zh-CN')
  })
})

// Persistence for folders
const STORAGE_KEY = 'finance_template_folders'

function loadCustomFolders() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      customFolders.value = JSON.parse(saved)
    }
  } catch (e) {
    console.error('Failed to load custom folders', e)
  }
}

function saveCustomFolders() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(customFolders.value))
  } catch (e) {
    console.error('Failed to save custom folders', e)
  }
}

// Actions
async function fetchTemplates() {
  loading.value = true
  try {
    const data = await $fetch<{ transactions: Template[] }>('/api/finance/transactions', {
      query: { isTemplate: 'true' }
    })
    templates.value = data.transactions || []
  } catch (e: any) {
    toast.error('加载模板失败')
  } finally {
    loading.value = false
  }
}

// Folder Actions
async function createFolder() {
  let name = '新建文件夹'
  let counter = 1
  while (availableFolders.value.includes(name)) {
    name = `新建文件夹 ${counter++}`
  }

  customFolders.value.push(name)
  saveCustomFolders()

  await nextTick()
  startFolderEdit(name)
}

function deleteFolder(name: string) {
  // Only allow deleting empty folders (checked in UI)
  const idx = customFolders.value.indexOf(name)
  if (idx > -1) {
    customFolders.value.splice(idx, 1)
    saveCustomFolders()
    toast.success('文件夹已删除')
  }
}

function startFolderEdit(name: string) {
  editingFolder.value = name
  editFolderName.value = name
  nextTick(() => {
    // Handle both array ref (v-for) and single
    if (Array.isArray(folderInputRef.value)) {
      folderInputRef.value[0]?.focus()
    } else {
      folderInputRef.value?.focus()
    }
  })
}

function cancelFolderEdit() {
  editingFolder.value = null
  editFolderName.value = ''
}

async function saveFolderRename(oldName: string) {
  const newName = editFolderName.value.trim()
  if (!newName || newName === oldName) {
    cancelFolderEdit()
    return
  }

  if (availableFolders.value.includes(newName) && newName !== oldName) {
    toast.error('文件夹名称已存在')
    return
  }

  // 1. Update Custom Folders list
  const idx = customFolders.value.indexOf(oldName)
  if (idx > -1) {
    customFolders.value[idx] = newName
  } else {
    // If it wasn't in custom folders (e.g. came from templates only), add it
    customFolders.value.push(newName)
  }
  saveCustomFolders()

  // 2. Update all templates in this folder
  const templatesInFolder = templates.value.filter((t) => t.templateFolder === oldName)

  if (templatesInFolder.length > 0) {
    try {
      await Promise.all(
        templatesInFolder.map((t) =>
          $fetch(`/api/finance/transactions/${t.id}`, {
            method: 'PUT',
            body: { templateFolder: newName }
          })
        )
      )
      // Update local state
      templatesInFolder.forEach((t) => (t.templateFolder = newName))
      toast.success('文件夹重命名成功')
    } catch (e) {
      toast.error('部分模板更新失败')
      fetchTemplates()
    }
  }

  editingFolder.value = null
}

function toggleFolder(name: string) {
  if (editingFolder.value === name) return

  if (collapsedFolders.value.has(name)) {
    collapsedFolders.value.delete(name)
  } else {
    collapsedFolders.value.add(name)
  }
}

// Template Actions
function startEdit(t: Template) {
  editingId.value = t.id
  editForm.value = {
    templateName: t.templateName || t.category,
    templateFolder: t.templateFolder || ''
  }
}

// 完整编辑弹窗函数
function openEditModal(t: Template) {
  editingTemplate.value = t
  fullEditForm.value = {
    templateName: t.templateName || t.category,
    templateFolder: t.templateFolder || '',
    type: t.type,
    amount: t.amount,
    category: t.category,
    account: t.account || '默认账户',
    description: t.description || '',
    tags: [...(t.tags || [])],
    date: t.date ? new Date(t.date).toISOString().slice(0, 16) : ''
  }
  showEditModal.value = true
  // 加载分类和账户数据
  fetchEditCategories()
  fetchEditAccounts()
}

function closeEditModal() {
  showEditModal.value = false
  editingTemplate.value = null
}

function cancelEdit() {
  editingId.value = null
}

async function saveTemplate(id: string) {
  try {
    await $fetch(`/api/finance/transactions/${id}`, {
      method: 'PUT',
      body: {
        templateName: editForm.value.templateName,
        templateFolder: editForm.value.templateFolder
      }
    })

    // Update local
    const t = templates.value.find((t) => t.id === id)
    if (t) {
      t.templateName = editForm.value.templateName
      t.templateFolder = editForm.value.templateFolder
    }

    editingId.value = null
    toast.success('模板已更新')
  } catch (e) {
    toast.error('更新失败')
  }
}

async function deleteTemplate(id: string) {
  const ok = await confirm({
    title: '删除模板',
    message: '确定要删除这个交易模板吗？',
    confirmText: '删除',
    cancelText: '取消',
    variant: 'danger'
  })

  if (!ok) return

  try {
    await $fetch(`/api/finance/transactions/${id}`, { method: 'DELETE' })
    templates.value = templates.value.filter((t) => t.id !== id)
    toast.success('模板已删除')
  } catch (e) {
    toast.error('删除失败')
  }
}

// Watchers
watch(
  () => props.isOpen,
  (val) => {
    if (val) {
      fetchTemplates()
      loadCustomFolders()
    }
  }
)

onMounted(() => {
  loadCustomFolders()
})
</script>
