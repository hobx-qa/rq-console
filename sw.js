// لوحة رفيقك: يستقبل تنبيهات الطلبات حتى واللوحة مغلقة. لا يخزّن أي صفحات أو بيانات.
const ACK = "https://odjcggrfeeqvlyfhobrt.supabase.co/rest/v1/rpc/ack_alert";
const KEY = "sb_publishable_xMhJJcXUm6jlvFHqGZj9ow_Eb-GSudO";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
const tell = msg => self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(l => l.forEach(c => c.postMessage(msg)));

self.addEventListener("push", e => {
  let d = {}; try { d = e.data.json(); } catch (_) {}
  const ring = !!d.ring;
  const opt = {
    body: d.body || "", tag: d.tag || "rq", renotify: true, requireInteraction: ring, silent: false,
    icon: "icon-192.png?v=2", badge: "icon-192.png?v=2", dir: "rtl", lang: "ar",
    data: { ack: d.ack || null, url: "./#bk" },
  };
  if (ring) {
    opt.vibrate = [900, 250, 900, 250, 900, 250, 900, 250, 900, 250, 900, 250, 900, 250, 900];
    opt.actions = [{ action: "ack", title: "وصلني ✓" }, { action: "open", title: "افتح اللوحة" }];
  }
  e.waitUntil(Promise.all([self.registration.showNotification(d.title || "لوحة رفيقك", opt), ring ? tell({ t: "ring" }) : null]));
});

self.addEventListener("notificationclick", e => {
  const d = e.notification.data || {}; e.notification.close();
  const jobs = [];
  if (d.ack) jobs.push(fetch(ACK, { method: "POST", headers: { "content-type": "application/json", apikey: KEY }, body: JSON.stringify({ p_token: d.ack }) }).catch(() => {}).then(() => tell({ t: "stop" })));
  if (e.action !== "ack") jobs.push(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(l => l[0] ? l[0].focus() : self.clients.openWindow(d.url || "./")));
  e.waitUntil(Promise.all(jobs));
});
