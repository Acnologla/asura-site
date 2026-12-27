<template>
  <main class="invite-page">
    <div class="container">
      <div v-if="isPhone" class="card invite-card">
        <div class="brand-square">A</div>
        <h1 class="h-display">{{ $t("invite.title") }}</h1>
        <p>{{ $t("invite.text") }}</p>
        <a class="btn btn-primary" :href="appUrl">{{ $t("invite.openApp") }}</a>
        <a :href="webUrl">{{ $t("invite.useBrowser") }}</a>
      </div>
      <div v-else class="card invite-card">
        <div class="brand-square">A</div>
        <h1 class="h-display">Redirecionando…</h1>
        <p>Te levando para o Discord para adicionar o Asura.</p>
      </div>
    </div>
  </main>
</template>

<script>
import {
  discordAppUrl,
  discordAutoAppUrl,
  discordWebUrl,
  inAppBrowser,
  isPhone,
} from "../analytics/invite";

export default {
  name: "Invite",
  data() {
    return { isPhone, appUrl: discordAppUrl, webUrl: discordWebUrl };
  },
  mounted() {
    if (!isPhone) window.location.replace(discordWebUrl);
    // The buttons stay on screen in case the phone refuses to open the app without a tap.
    else if (!inAppBrowser) window.location.href = discordAutoAppUrl;
  },
};
</script>

<style scoped>
.invite-page {
  padding: 120px 0;
}
.invite-card {
  padding: 60px 40px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  max-width: 480px;
  margin: 0 auto;
}
.brand-square {
  width: 64px;
  height: 64px;
  border-radius: 14px;
  background: linear-gradient(135deg, #7c4dff 0%, #4a1fd1 100%);
  display: grid;
  place-items: center;
  color: #fff;
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 36px;
  box-shadow: 0 12px 30px -10px rgba(74, 31, 209, 0.5);
}
h1 {
  font-size: 32px;
  margin: 0;
}
p {
  color: var(--ink-2);
  font-size: 15px;
  margin: 0;
}
</style>
