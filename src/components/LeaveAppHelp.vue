<template>
  <div v-if="help.url" class="leave-app-overlay" @click.self="close">
    <div class="leave-app-card" role="dialog" aria-modal="true">
      <h2 class="h-display leave-app-title">{{ $t("leaveApp.title") }}</h2>
      <p>{{ $t("leaveApp.text") }}</p>
      <button v-if="help.canRetry" class="btn btn-primary" @click="retry">
        {{ $t("leaveApp.retry") }}
      </button>
      <p>{{ $t("leaveApp.copyHint") }}</p>
      <div class="leave-app-copy">
        <input ref="link" :value="help.url" readonly />
        <button class="btn btn-ghost" @click="copy">
          {{ $t(copied ? "leaveApp.copied" : "leaveApp.copy") }}
        </button>
      </div>
      <button class="leave-app-text-btn" @click="continueHere">
        {{ $t("leaveApp.continueHere") }}
      </button>
      <button class="leave-app-text-btn" @click="close">
        {{ $t("leaveApp.close") }}
      </button>
    </div>
  </div>
</template>

<script>
import { leaveApp, leaveAppHelp } from "../analytics/invite";

export default {
  name: "LeaveAppHelp",
  data() {
    return { help: leaveAppHelp, copied: false };
  },
  methods: {
    close() {
      this.help.url = "";
      this.copied = false;
    },
    retry() {
      const { url } = this.help;
      this.close();
      leaveApp(url);
    },
    copy() {
      // The apps' browsers can lack navigator.clipboard. The link stays selected if this fails too.
      const { link } = this.$refs;
      link.focus();
      link.setSelectionRange(0, link.value.length);
      this.copied = document.execCommand("copy");
    },
    continueHere() {
      window.location.href = this.help.url;
    },
  },
};
</script>

<style scoped>
.leave-app-overlay {
  position: fixed;
  inset: 0;
  background: rgba(20, 16, 31, 0.5);
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  place-items: center;
  z-index: 200;
  padding: 24px;
}
.leave-app-card {
  background: var(--surface);
  border-radius: var(--radius-lg);
  padding: 28px 24px;
  max-width: 420px;
  width: 100%;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 14px;
  box-shadow: var(--shadow-lg);
}
.leave-app-title {
  font-size: 24px;
}
.leave-app-card .btn {
  justify-content: center;
}
.leave-app-copy {
  display: flex;
  gap: 8px;
}
.leave-app-copy input {
  flex: 1;
  min-width: 0;
  padding: 0 12px;
  font-size: 16px;
  color: var(--ink-2);
  border: 1px solid var(--line-2);
  border-radius: var(--radius-sm);
}
.leave-app-text-btn {
  padding: 6px;
  color: var(--ink-2);
  text-decoration: underline;
  background: none;
  border: 0;
  cursor: pointer;
}
</style>
