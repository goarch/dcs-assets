requirejs.config({
    "baseUrl": "js/lib",
    "paths": {
      "app": "../app",
      "jquery": "jquery-2.0.3",
      "jqueryMenu": "jquery.dropdown",
      "bootstrap": "bootstrap/js/bootstrap",
      "ui_bootstrap_tpls": "ui_bootstrap_tpls",
      "angular_app": "../app/angular_app",
      "angular": "angular",
      "pref_storage": "pref_storage",
      "pref_app": "../app/pref_app"
    },
    "shim": {
    		"angular": { exports:"angular" },
        "jqueryMenu":["jquery"],
        "bootstrap": ["jquery"],
        "ui_bootstrap_tpls": ["angular"],
        "alwb": ["jquery", "jqueryMenu", "bootstrap"],
        "dcs": ["alwb"],
        "angular_app":["angular"],
        "pref_app": ["jquery"]
    }
});

// Start the app: the modules app/main.js asked for, asked for here directly
// (one fetch less before the page's scripts run; DRAFT 2026-12-18)
requirejs(["dcs","angular","ui_bootstrap_tpls","angular_app","pref_app"], function (dcs, angular, ui_bootstrap_tpls, angular_app, pref_app) {
});
