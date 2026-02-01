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
    class="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in duration-300"
    @click.self="closeEditModal"
  >
    <div
      class="bg-background rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden border-2 border-border/50 animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh]"
      @click.stop
    >
      <!-- Header -->
      <div
        class="px-8 py-5 border-b-2 flex justify-between items-center bg-gradient-to-r from-muted/40 to-muted/20 shrink-0"
      >
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <svg class="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
              ></path>
            </svg>
          </div>
          <h3 class="font-bold text-xl">编辑模板</h3>
        </div>
        <button
          class="w-9 h-9 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all flex items-center justify-center group"
          @click="closeEditModal"
        >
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
            class="group-hover:rotate-90 transition-transform duration-200"
          >
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
      <!-- Form content -->
      <div class="flex-1 overflow-y-auto p-8 space-y-7">
        <!-- 模板信息区域 - 突出显示 -->
        <div
          class="relative bg-gradient-to-br from-primary/8 via-primary/5 to-transparent border-2 border-primary/25 rounded-2xl p-7 space-y-6 shadow-lg shadow-primary/5 overflow-hidden"
        >
          <!-- 装饰性背景 -->
          <div
            class="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"
          ></div>
          <div
            class="absolute bottom-0 left-0 w-24 h-24 bg-primary/5 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2"
          ></div>

          <div class="relative flex items-center gap-3 text-primary">
            <div class="w-8 h-8 rounded-lg bg-primary/15 flex items-center justify-center">
              <svg
                class="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                stroke-width="2.5"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                ></path>
              </svg>
            </div>
            <span class="text-base font-bold">模板信息</span>
          </div>

          <div class="relative grid grid-cols-2 gap-6">
            <!-- Template Name -->
            <div class="col-span-2">
              <label
                class="block text-sm font-bold mb-2.5 text-foreground flex items-center gap-1.5"
              >
                <span>模板名称</span>
                <span class="text-red-500 text-lg">*</span>
              </label>
              <div class="relative group">
                <input
                  v-model="fullEditForm.templateName"
                  type="text"
                  class="w-full px-4 py-3.5 rounded-xl border-2 border-primary/30 bg-background/50 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary focus:bg-background text-base font-medium transition-all placeholder:text-muted-foreground/50 hover:border-primary/40"
                  placeholder="例如：每月房租"
                />
                <div
                  class="absolute inset-0 rounded-xl bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none -z-10"
                ></div>
              </div>
            </div>

            <!-- Template Folder -->
            <div class="relative col-span-2">
              <label class="block text-sm font-bold mb-2.5 text-foreground">模板文件夹</label>
              <button
                type="button"
                class="w-full px-4 py-3.5 rounded-xl border-2 border-primary/30 bg-background/50 backdrop-blur-sm text-left flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all hover:border-primary/40 hover:bg-background group"
                @click="showFolderDropdown = !showFolderDropdown"
              >
                <div class="flex items-center gap-3">
                  <div
                    class="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/15 transition-colors"
                  >
                    <svg
                      class="w-4 h-4 text-primary"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      stroke-width="2"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
                      ></path>
                    </svg>
                  </div>
                  <span v-if="fullEditForm.templateFolder" class="truncate font-semibold">{{
                    fullEditForm.templateFolder
                  }}</span>
                  <span v-else class="text-muted-foreground font-medium">未分类</span>
                </div>
                <svg
                  class="w-5 h-5 opacity-50 transition-all duration-300"
                  :class="{ 'rotate-180': showFolderDropdown, 'text-primary': showFolderDropdown }"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  stroke-width="2"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"></path>
                </svg>
              </button>
              <div
                v-if="showFolderDropdown"
                class="absolute z-20 w-full mt-2 bg-background/95 backdrop-blur-xl border-2 border-border/50 rounded-xl shadow-2xl max-h-60 overflow-y-auto p-2 animate-in zoom-in-95 duration-200"
              >
                <!-- 未分类选项 -->
                <button
                  type="button"
                  class="w-full flex items-center gap-3 px-4 py-3 text-sm rounded-lg hover:bg-primary/10 text-left transition-all group"
                  @click="fullEditForm.templateFolder = ''; showFolderDropdown = false"
                >
                  <div
                    class="w-7 h-7 rounded-lg bg-muted flex items-center justify-center group-hover:bg-primary/15 transition-colors"
                  >
                    <svg
                      class="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary transition-colors"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      stroke-width="2"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        d="M6 18L18 6M6 6l12 12"
                      ></path>
                    </svg>
                  </div>
                  <span
                    class="text-muted-foreground font-semibold group-hover:text-foreground transition-colors"
                    >未分类</span
                  >
                </button>
                <!-- 已有文件夹 -->
                <button
                  v-for="folder in availableFolders"
                  :key="folder"
                  type="button"
                  class="w-full flex items-center gap-3 px-4 py-3 text-sm rounded-lg hover:bg-primary/10 text-left transition-all group"
                  @click="fullEditForm.templateFolder = folder; showFolderDropdown = false"
                >
                  <div
                    class="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors"
                  >
                    <svg
                      class="w-3.5 h-3.5 text-primary"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      stroke-width="2"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
                      ></path>
                    </svg>
                  </div>
                  <span class="font-semibold group-hover:text-primary transition-colors">{{
                    folder
                  }}</span>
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
        <div class="flex items-center gap-4 py-2">
          <div
            class="flex-1 h-[2px] bg-gradient-to-r from-transparent via-border/60 to-transparent"
          ></div>
          <div
            class="flex items-center gap-2 px-4 py-1.5 bg-muted/50 rounded-full border border-border/50"
          >
            <svg
              class="w-3.5 h-3.5 text-muted-foreground"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              stroke-width="2"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              ></path>
            </svg>
            <span class="text-xs font-bold text-muted-foreground uppercase tracking-wider"
              >交易详情</span
            >
          </div>
          <div
            class="flex-1 h-[2px] bg-gradient-to-r from-transparent via-border/60 to-transparent"
          ></div>
        </div>

        <!-- Type Switcher -->
        <div
          class="relative grid grid-cols-2 gap-3 bg-gradient-to-br from-muted/60 to-muted/40 p-2 rounded-2xl shadow-inner"
        >
          <button
            type="button"
            :class="`relative py-4 text-base font-bold rounded-xl transition-all duration-300 ${fullEditForm.type === 'expense' ? 'bg-gradient-to-br from-red-50 to-red-100 dark:from-red-950/50 dark:to-red-900/30 shadow-lg text-red-600 dark:text-red-400 scale-[1.03] border-2 border-red-200 dark:border-red-800' : 'text-muted-foreground hover:text-foreground hover:bg-background/60 border-2 border-transparent'}`"
            @click="fullEditForm.type = 'expense'; fullEditForm.category = ''"
          >
            <div class="flex items-center justify-center gap-2.5">
              <div
                :class="`w-9 h-9 rounded-lg flex items-center justify-center transition-all ${fullEditForm.type === 'expense' ? 'bg-red-500/15 dark:bg-red-500/20' : 'bg-muted/50'}`"
              >
                <svg
                  class="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  stroke-width="2.5"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"
                  ></path>
                </svg>
              </div>
              <span>支出</span>
            </div>
            <div
              v-if="fullEditForm.type === 'expense'"
              class="absolute inset-0 rounded-xl bg-gradient-to-br from-red-500/5 to-transparent pointer-events-none"
            ></div>
          </button>
          <button
            type="button"
            :class="`relative py-4 text-base font-bold rounded-xl transition-all duration-300 ${fullEditForm.type === 'income' ? 'bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-950/50 dark:to-emerald-900/30 shadow-lg text-emerald-600 dark:text-emerald-400 scale-[1.03] border-2 border-emerald-200 dark:border-emerald-800' : 'text-muted-foreground hover:text-foreground hover:bg-background/60 border-2 border-transparent'}`"
            @click="fullEditForm.type = 'income'; fullEditForm.category = ''"
          >
            <div class="flex items-center justify-center gap-2.5">
              <div
                :class="`w-9 h-9 rounded-lg flex items-center justify-center transition-all ${fullEditForm.type === 'income' ? 'bg-emerald-500/15 dark:bg-emerald-500/20' : 'bg-muted/50'}`"
              >
                <svg
                  class="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  stroke-width="2.5"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  ></path>
                </svg>
              </div>
              <span>收入</span>
            </div>
            <div
              v-if="fullEditForm.type === 'income'"
              class="absolute inset-0 rounded-xl bg-gradient-to-br from-emerald-500/5 to-transparent pointer-events-none"
            ></div>
          </button>
        </div>

        <!-- 两列布局 -->
        <div class="grid grid-cols-2 gap-6">
          <!-- Amount -->
          <div class="col-span-2">
            <label class="block text-sm font-bold mb-2.5 flex items-center gap-1.5">
              <span>金额</span>
              <span class="text-red-500 text-lg">*</span>
            </label>
            <div class="relative group">
              <div class="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
                <div
                  class="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center group-focus-within:bg-primary/15 transition-colors"
                >
                  <span class="text-primary font-bold text-base">¥</span>
                </div>
              </div>
              <input
                v-model="fullEditForm.amount"
                type="number"
                step="0.01"
                class="w-full pl-16 pr-4 py-4 rounded-xl border-2 bg-background/50 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary focus:bg-background text-xl font-bold transition-all placeholder:text-muted-foreground/40 hover:border-primary/30"
                placeholder="0.00"
              />
              <div
                class="absolute inset-0 rounded-xl bg-primary/5 opacity-0 group-hover:opacity-100 group-focus-within:opacity-0 transition-opacity pointer-events-none -z-10"
              ></div>
            </div>
          </div>

          <!-- Category -->
          <div class="relative">
            <label class="block text-sm font-bold mb-2.5 flex items-center gap-1.5">
              <span>分类</span>
              <span class="text-red-500 text-lg">*</span>
            </label>
            <button
              type="button"
              class="w-full px-4 py-3.5 rounded-xl border-2 bg-background/50 backdrop-blur-sm text-left flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all hover:border-primary/30 hover:bg-background group"
              @click="showCategoryDropdown = !showCategoryDropdown"
            >
              <div v-if="fullEditForm.category" class="flex items-center gap-3">
                <div class="relative">
                  <div
                    class="w-5 h-5 rounded-full shadow-sm"
                    :style="{ backgroundColor: getEditCategoryColor(fullEditForm.category) }"
                  ></div>
                  <div
                    class="absolute inset-0 rounded-full blur-sm opacity-50"
                    :style="{ backgroundColor: getEditCategoryColor(fullEditForm.category) }"
                  ></div>
                </div>
                <span class="truncate font-semibold">{{ fullEditForm.category }}</span>
              </div>
              <span v-else class="text-muted-foreground font-medium">选择分类</span>
              <svg
                class="w-5 h-5 opacity-50 transition-all duration-300 group-hover:opacity-100"
                :class="{ 'rotate-180 text-primary': showCategoryDropdown }"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                stroke-width="2"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"></path>
              </svg>
            </button>
            <div
              v-if="showCategoryDropdown"
              class="absolute z-20 w-full mt-2 bg-background/95 backdrop-blur-xl border-2 border-border/50 rounded-xl shadow-2xl max-h-60 overflow-y-auto p-2 animate-in zoom-in-95 duration-200"
            >
              <button
                v-for="c in editAvailableCategories"
                :key="c.id"
                type="button"
                class="w-full flex items-center gap-3 px-4 py-3 text-sm rounded-lg hover:bg-primary/10 text-left transition-all group"
                @click="fullEditForm.category = c.name; showCategoryDropdown = false"
              >
                <div class="relative">
                  <div
                    class="w-5 h-5 rounded-full shadow-sm"
                    :style="{ backgroundColor: c.color }"
                  ></div>
                  <div
                    class="absolute inset-0 rounded-full blur-sm opacity-0 group-hover:opacity-50 transition-opacity"
                    :style="{ backgroundColor: c.color }"
                  ></div>
                </div>
                <span class="font-semibold group-hover:text-primary transition-colors">{{
                  c.name
                }}</span>
              </button>
              <div
                v-if="editAvailableCategories.length === 0"
                class="px-4 py-4 text-sm text-muted-foreground text-center font-medium"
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
            <label class="block text-sm font-bold mb-2.5">账户</label>
            <button
              type="button"
              class="w-full px-4 py-3.5 rounded-xl border-2 bg-background/50 backdrop-blur-sm text-left flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all hover:border-primary/30 hover:bg-background group"
              @click="showAccountDropdown = !showAccountDropdown"
            >
              <span v-if="fullEditForm.account" class="truncate font-semibold">{{
                fullEditForm.account
              }}</span>
              <span v-else class="text-muted-foreground font-medium">选择账户</span>
              <svg
                class="w-5 h-5 opacity-50 transition-all duration-300 group-hover:opacity-100"
                :class="{ 'rotate-180 text-primary': showAccountDropdown }"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                stroke-width="2"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"></path>
              </svg>
            </button>
            <div
              v-if="showAccountDropdown"
              class="absolute z-20 w-full mt-2 bg-background/95 backdrop-blur-xl border-2 border-border/50 rounded-xl shadow-2xl max-h-60 overflow-y-auto p-2 animate-in zoom-in-95 duration-200"
            >
              <button
                v-for="acc in editAccounts"
                :key="acc.id"
                type="button"
                class="w-full flex items-center justify-between px-4 py-3 text-sm rounded-lg hover:bg-primary/10 text-left transition-all group"
                @click="fullEditForm.account = acc.name; showAccountDropdown = false"
              >
                <span class="font-semibold group-hover:text-primary transition-colors">{{
                  acc.name
                }}</span>
                <span
                  class="text-xs text-muted-foreground font-bold px-2 py-1 bg-muted/50 rounded-md group-hover:bg-primary/10 transition-colors"
                  >¥{{ acc.balance?.toFixed(2) || '0.00' }}</span
                >
              </button>
              <div
                v-if="editAccounts.length === 0"
                class="px-4 py-4 text-sm text-muted-foreground text-center font-medium"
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
            <label class="block text-sm font-bold mb-2.5">日期</label>
            <div class="relative group">
              <input
                v-model="fullEditForm.date"
                type="datetime-local"
                class="w-full px-4 py-3.5 rounded-xl border-2 bg-background/50 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary focus:bg-background transition-all hover:border-primary/30 font-medium"
              />
              <div
                class="absolute inset-0 rounded-xl bg-primary/5 opacity-0 group-hover:opacity-100 group-focus-within:opacity-0 transition-opacity pointer-events-none -z-10"
              ></div>
            </div>
          </div>

          <!-- Description -->
          <div class="col-span-2">
            <label class="block text-sm font-bold mb-2.5">备注</label>
            <div class="relative group">
              <textarea
                v-model="fullEditForm.description"
                rows="3"
                class="w-full px-4 py-3.5 rounded-xl border-2 bg-background/50 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary focus:bg-background resize-none transition-all hover:border-primary/30 font-medium placeholder:text-muted-foreground/50"
                placeholder="添加备注..."
              ></textarea>
              <div
                class="absolute inset-0 rounded-xl bg-primary/5 opacity-0 group-hover:opacity-100 group-focus-within:opacity-0 transition-opacity pointer-events-none -z-10"
              ></div>
            </div>
          </div>

          <!-- Tags -->
          <div class="col-span-2">
            <label class="block text-sm font-bold mb-2.5">标签</label>
            <div
              class="flex flex-wrap gap-2.5 p-4 border-2 rounded-xl bg-background/50 backdrop-blur-sm focus-within:ring-2 focus-within:ring-primary/40 focus-within:border-primary focus-within:bg-background min-h-[60px] transition-all hover:border-primary/30 group"
            >
              <span
                v-for="(tag, index) in fullEditForm.tags"
                :key="index"
                class="bg-gradient-to-br from-primary/15 to-primary/10 text-primary px-3.5 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:from-primary/20 hover:to-primary/15 transition-all shadow-sm hover:shadow group/tag"
              >
                <svg
                  class="w-3 h-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  stroke-width="2.5"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
                  ></path>
                </svg>
                {{ tag }}
                <button
                  type="button"
                  class="w-5 h-5 rounded-full hover:bg-primary/25 flex items-center justify-center transition-all opacity-70 hover:opacity-100 group-hover/tag:opacity-100"
                  @click="removeEditTag(index)"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="3"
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
                class="flex-1 bg-transparent focus:outline-none min-w-[140px] text-sm py-2 font-medium placeholder:text-muted-foreground/50"
                @keydown.enter.prevent="addEditTag"
                @keydown.tab.prevent="addEditTag"
                @keydown.,.prevent="addEditTag"
                @keydown.backspace="handleEditBackspace"
              />
            </div>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="pt-6 flex gap-4 border-t-2 border-border/50">
          <button
            type="button"
            class="flex-1 py-4 border-2 rounded-xl hover:bg-muted/50 transition-all font-bold text-base hover:border-primary/30 group flex items-center justify-center gap-2"
            @click="closeEditModal"
          >
            <svg
              class="w-5 h-5 opacity-70 group-hover:opacity-100 transition-opacity"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              stroke-width="2"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
            取消
          </button>
          <button
            type="button"
            class="flex-1 py-4 bg-gradient-to-r from-primary to-primary/90 text-primary-foreground rounded-xl hover:from-primary/90 hover:to-primary/80 transition-all font-bold text-base shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2.5 group"
            @click="saveEditModal"
          >
            <div
              class="w-6 h-6 rounded-lg bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-colors"
            >
              <svg
                class="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                stroke-width="3"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"></path>
              </svg>
            </div>
            保存模板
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
