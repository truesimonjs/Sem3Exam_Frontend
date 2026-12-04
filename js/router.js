// Hash routing works on a static web server without a rewrite rule.
var router = VueRouter.createRouter({
  history: VueRouter.createWebHashHistory(),
  routes: [
    { path: "/", name: "home", component: app.component("strom-view") },
    { path: "/profil", name: "profil", component: app.component("profile-view") },
    { path: "/login", name: "login", component: app.component("login-view") },
    { path: "/register", name: "register", component: app.component("register-view") },
  ],
});

app.use(router);
