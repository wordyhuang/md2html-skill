/**
 * 页面外壳：WdStation 外框架 + WdPanel 内容面板 + WdAnchor 章节导航
 * 依赖：Vue 3 / Element Plus / ElementPlusIconsVue / WorkDesktop（均由 HTML 内嵌引入）
 */
(function () {
  "use strict";

  var DEFAULT_TITLE = "Markdown 文档";

  // WorkDesktop 全局配置必须在 app.use(WorkDesktop) 之前声明
  window.workDesktopConfig = {
    theme: { colors: { primary: "#2563eb" } }
  };

  var appMounted = false;

  function getDocTitle(data) {
    var metadata = (data && data.metadata) || {};
    if (metadata.title) return String(metadata.title);
    var blocks = (data && data.blocks) || [];
    for (var i = 0; i < blocks.length; i++) {
      if (blocks[i].type === "heading" && blocks[i].text) {
        return String(blocks[i].text);
      }
    }
    return DEFAULT_TITLE;
  }

  function resolveDark() {
    try {
      var saved = localStorage.getItem("md-theme");
      if (saved === "dark") return true;
      if (saved === "light") return false;
    } catch (e) {
      // localStorage 不可用时忽略，回退到系统偏好
    }
    return !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
  }

  function applyTheme(dark) {
    document.documentElement.classList.toggle("dark", dark);
  }

  function mount(data, errorMessage) {
    if (appMounted) return;

    var renderer = window.MdRenderer;
    if (!renderer) {
      console.error("未找到 MdRenderer，请检查 renderer.js 是否加载成功");
      return;
    }
    appMounted = true;

    var metadata = (data && data.metadata) || {};
    var pageTitle = errorMessage ? "文档加载失败" : getDocTitle(data);
    document.title = pageTitle;

    var contentHtml = errorMessage
      ? '<div class="error">加载文档数据失败：' + renderer.escapeHtml(errorMessage) + "</div>"
      : renderer.renderMetaHtml(metadata) + renderer.renderBlocksToHtml((data && data.blocks) || []);

    var tocCount = ((data && data.toc) || []).length;
    var isDark = resolveDark();
    applyTheme(isDark);

    var app = window.Vue.createApp({
      data: function () {
        return {
          pageTitle: pageTitle,
          contentHtml: contentHtml,
          tocCount: tocCount,
          isDark: isDark,
          toolbarConfig: {
            refresh: "right",
            fullscreen: "right",
            settings: "none",
            user: "none",
            login: "none"
          }
        };
      },
      methods: {
        toggleTheme: function () {
          this.isDark = !this.isDark;
          applyTheme(this.isDark);
          try {
            localStorage.setItem("md-theme", this.isDark ? "dark" : "light");
          } catch (e) {
            // localStorage 不可用时仅本次生效
          }
        }
      },
      template: `
<wd-station
  :title="pageTitle"
  logo="Document"
  menu-mode="none"
  router-mode="html"
  :collapsible="false"
  :toolbar-config="toolbarConfig"
>
  <template #header-right>
    <el-tooltip content="切换明暗模式" placement="bottom">
      <el-icon class="md-theme-toggle" @click="toggleTheme">
        <component :is="isDark ? 'Sunny' : 'Moon'" />
      </el-icon>
    </el-tooltip>
  </template>
  <wd-panel shadow="never">
    <article class="md-body" v-html="contentHtml"></article>
  </wd-panel>
  <wd-anchor v-if="tocCount >= 2" :expanded="true" :offset="80" />
</wd-station>
`
    });

    app.use(window.ElementPlus);

    // 注册全部图标，供 wd 组件的图标名与模板中的图标组件使用
    var icons = window.ElementPlusIconsVue || {};
    Object.keys(icons).forEach(function (name) {
      app.component(name, icons[name]);
    });

    app.use(window.WorkDesktop.WorkDesktop);
    app.mount("#app");
  }

  function boot() {
    // 优先读取内嵌 JSON
    var embedded = document.getElementById("md-data");
    if (embedded) {
      try {
        mount(JSON.parse(embedded.textContent));
      } catch (e) {
        console.error("解析内嵌 JSON 失败:", e);
        mount(null, e.message);
      }
      return;
    }

    // 外链模式：读取 body 的 data-json，缺省时按同名 .json 推断
    var jsonPath = document.body.getAttribute("data-json");
    if (!jsonPath) {
      jsonPath = window.location.pathname.replace(/\.html?$/i, ".json");
    }

    fetch(jsonPath)
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        mount(data);
      })
      .catch(function (err) {
        console.error("加载 JSON 失败:", err);
        mount(null, err.message);
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
