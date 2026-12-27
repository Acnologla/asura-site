<template>
  <div id="app">
    <Nav />
    <main class="app-main">
      <router-view />
    </main>
    <Footer />
    <LeaveAppHelp />
  </div>
</template>

<script>
import Nav from "./components/Nav";
import Footer from "./components/Footer";
import LeaveAppHelp from "./components/LeaveAppHelp";
import { markAppRendered } from "./seo/render";

if (typeof window !== "undefined" && window.gtag) {
  window.gtag("event", "conversion", {
    send_to: "AW-11526751589/R_svCOOJj_4ZEOWKsfgq",
    value: 1.0,
    currency: "BRL",
  });
}

export default {
  components: { Nav, Footer, LeaveAppHelp },
  mounted() {
    this.markStaticRouteRendered();
  },
  watch: {
    $route() {
      this.markStaticRouteRendered();
    },
  },
  methods: {
    markStaticRouteRendered() {
      if (this.$route.meta.staticRender) {
        this.$nextTick(markAppRendered);
      }
    },
  },
};
</script>

<style>
#app {
  font-family: var(--font-body);
  color: var(--ink);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
.app-main {
  flex: 1;
}
</style>
