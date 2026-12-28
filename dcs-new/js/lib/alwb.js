var resized = false;
var originalFontSize;
var adjustedFontSize;
var elements;
var alertShown = false;
var maxWidth = screen.width;
var viewport = document.getElementsByName('viewport')[0];
var bilingual = (($(".leftCell").length > 0) && ($(".RightCell").length > 0));
var displayingBilingual = true;
var indexPage = false;
var lang1;
var lang2;
var lang1IsGreek = false;
var lang2IsGreek = false;


var isMobile = {
  Android: function () {
    return (navigator.userAgent.match(/Android/i) != null);
  },
  AndroidPhone: function () {
    return (
      (navigator.userAgent.match(/Android/i) != null)
      && (navigator.userAgent.match(/Mobile/i) != null)
    );
  },
  BlackBerry: function () {
    return (navigator.userAgent.match(/BlackBerry/i) != null);
  },
  iOS: function () {
    return (navigator.userAgent.match(/iPhone|iPad|iPod/i) != null);
  },
  iPhone: function () {
    return (navigator.userAgent.match(/iPhone/i) != null);
  },
  iPad: function () {
    return (navigator.userAgent.match(/iPad/i) != null);
  },
  iPod: function () {
    return (navigator.userAgent.match(/iPod/i) != null);
  },
  Opera: function () {
    return (navigator.userAgent.match(/Opera Mini/i) != null);
  },
  Windows: function () {
    return (navigator.userAgent.match(/IEMobile/i) != null);
  },
  any: function () {
    return (isMobile.Android() || isMobile.BlackBerry() || isMobile.iOS() || isMobile.Opera() || isMobile.Windows());
  }
};

if (typeof alwbTooltips != 'undefined') {
  $(".tip-audio1").attr("title", alwbTooltips.l1.Audio);
  $(".tip-byzantine1").attr("title", alwbTooltips.l1.Byzantine);
  $(".tip-western1").attr("title", alwbTooltips.l1.Western);
  $(".tip-audio2").attr("title", alwbTooltips.l2.Audio);
  $(".tip-byzantine2").attr("title", alwbTooltips.l2.Byzantine);
  $(".tip-western2").attr("title", alwbTooltips.l2.Western);
}

function swapLang(myRow) {
  $(myRow.cells).toggle();
}

function stopSwap(myRow) {
  $("tr:has(.media-group)").removeAttr("onclick", "swapLang(this)");
}

function resumeSwap(myRow) {
  $("tr:has(.media-group)").attr("onclick", "swapLang(this)");
}

/**
 * The Greek (td.leftCell) or English (td.rightCell) cells of the service.
 * Selected by class, not by counting cells (td:even / td:odd), and leaving
 * out the one-language cover and credits tables made by splitTable(): counting
 * across those tables hid about half of their lines in one-column view.
 */
function serviceLanguageCells(side) {
  return $(side === 'left' ? 'td.leftCell' : 'td.rightCell').not('#coverTable td, #creditsTable td');
}

// Current language view: 'both' (B), 'gr' (G) or 'en' (E). Also used by the PDF/Word export.
var languageView = 'both';

/**
 * Re-applies the G / E view after rows have been swapped into the service
 * (Service Builder panel, Matins Ordinary): swapped-in rows arrive with both
 * languages showing. Nothing to do in the B view.
 */
function reapplyLanguageView() {
  if (languageView === 'gr') hideAllRight();
  else if (languageView === 'en') hideAllLeft();
}

/**
 * Cover and credits (made by splitTable) show one language across the full
 * width: Greek in the G view, English in the B and E views. Rows that have
 * only one language (Greek-only services) are left as they are.
 */
function showCoverAndCreditsLanguage(view) {
  $('#coverTable tr, #creditsTable tr').each(function () {
    var leftCell = $(this).children('td.leftCell');
    var rightCell = $(this).children('td.rightCell');
    if (!leftCell.length || !rightCell.length) return;
    leftCell.css('display', view === 'gr' ? '' : 'none');
    rightCell.css('display', view === 'gr' ? 'none' : '');
  });
}

/**
 * G / B / E buttons in the agesMenu (see setupLanguageViewButtons):
 * highlights the button for the current view ('gr', 'both' or 'en').
 */
function markLanguageView(view) {
  $('.agesMenu a.ages-view-btn').removeClass('active');
  $('.agesMenu a.ages-view-btn[data-view="' + view + '"]').addClass('active');
}

/**
 * Turns the three column icons in the agesMenu (generated with each service
 * file) into G / B / E buttons that are always visible:
 *   G = Greek only (hideAllRight), B = bilingual (showAll), E = English only (hideAllLeft).
 * The button for the current view is highlighted. On a one-language page the
 * buttons are hidden, since there is nothing to switch.
 */
function setupLanguageViewButtons() {
  var buttons = [
    { find: 'hideAllRight', view: 'gr', letter: 'G', title: 'Greek only', action: hideAllRight },
    { find: 'showAll', view: 'both', letter: 'B', title: 'Bilingual (Greek and English)', action: showAll },
    { find: 'hideAllLeft', view: 'en', letter: 'E', title: 'English only', action: hideAllLeft }
  ];

  var languages = String($('title').data('language') || '');
  var isBilingualPage = languages.split('-').length === 2;

  if (!document.getElementById('ages-view-btn-styles')) {
    var style = document.createElement('style');
    style.id = 'ages-view-btn-styles';
    // The letter keeps the menu icons' classes (fa, ages-menu-link), so it is
    // sized with them. Colors match the service index page: Greek blue
    // #0D5EAF, English red #B22234, Bilingual half blue / half red.
    // The current view is fully colored with a white frame; the others are dimmed.
    // !important keeps the colors after Day/Night mode, which sets an inline
    // background on everything in the menu.
    style.textContent =
      '.agesMenu a.ages-view-btn { text-decoration: none; }' +
      '.agesMenu i.fa.lang-view-letter {' +
      '  font-family: Arial, Helvetica, sans-serif; font-weight: bold; font-style: normal;' +
      '  width: 1.1em; line-height: 1; text-align: center; padding: 0.05em 0;' +
      '  margin: 0 0.12em; border: 0.1em solid transparent; border-radius: 0.15em;' +
      '  color: #ffffff !important; opacity: 0.55; transition: opacity 0.15s;' +
      '}' +
      '.agesMenu a.ages-view-btn[data-view="gr"] i.lang-view-letter { background: #0D5EAF !important; }' +
      '.agesMenu a.ages-view-btn[data-view="en"] i.lang-view-letter { background: #B22234 !important; }' +
      '.agesMenu a.ages-view-btn[data-view="both"] i.lang-view-letter {' +
      '  background: linear-gradient(90deg, #0D5EAF 50%, #B22234 50%) !important;' +
      '}' +
      '.agesMenu a.ages-view-btn:hover i.lang-view-letter { opacity: 0.85; }' +
      '.agesMenu a.ages-view-btn.active i.lang-view-letter { opacity: 1; border-color: #ffffff; }';
    document.head.appendChild(style);
  }

  buttons.forEach(function (button) {
    var link = $('.agesMenu > a[href*="' + button.find + '"]').get(0);
    if (!link || link.classList.contains('ages-view-btn')) return;

    // Keep the existing icon's size (set by the menu sizing code) for the letter
    var oldIcon = link.querySelector('i');
    var fontSize = oldIcon ? oldIcon.style.fontSize : '';

    link.href = '#';
    link.className = 'ages-view-btn';
    link.setAttribute('data-view', button.view);
    link.title = button.title;
    link.innerHTML = '<i class="fa ages-menu-link lang-view-letter">' + button.letter + '</i>';
    link.firstChild.style.fontSize = fontSize;
    link.addEventListener('click', function (event) {
      event.preventDefault();
      button.action();
    });
    if (!isBilingualPage) link.style.display = 'none';
  });

  markLanguageView(languageView);
}

function hideAllLeft() {
  $("td").css("display", "");
  $("div.media-group-empty").css("display", "");
  $("div.media-group-empty").addClass("m-g-e");
  $("tr:has(p.alttext,p.chant,p.heirmos,p.hymn,p.hymnlinefirst,p.hymnlinemiddle,p.hymnlinelast,p.prayer,p.prayerzero,p.verse,p.versecenter,p.inaudible,p.dialog,p.dialogzero,p.reading,p.readingzero,p.readingcenter,p.readingcenterzero,p.rubric,.media-group,.dialogafteractor,p.iambiccanon1,p.iambiccanon234,p.iambiccanon5)").attr("onclick", "swapLang(this)");
  $(".media-icon,i,li").attr("onmousedown", "stopSwap(this)");
  $(".media-icon,i,li").attr("onmouseout", "resumeSwap(this)");
  serviceLanguageCells('left').css("background-color", "#FFF7E6");
  serviceLanguageCells('left').css("display", "none");
  $("td").css("border", "0");

  languageView = 'en';
  showCoverAndCreditsLanguage(languageView);
  markLanguageView(languageView);

  displayingBilingual = false;
}

function hideAllRight() {
  $("td").css("display", "");
  $("div.media-group-empty").css("display", "");
  $("div.media-group-empty").addClass("m-g-e");
  $("tr:has(p.alttext,p.chant,p.heirmos,p.hymn,p.hymnlinefirst,p.hymnlinemiddle,p.hymnlinelast,p.prayer,p.prayerzero,p.verse,p.versecenter,p.inaudible,p.dialog,p.dialogzero,p.reading,p.readingzero,p.readingcenter,p.readingcenterzero,p.rubric,.media-group,.dialogafteractor,p.iambiccanon1,p.iambiccanon234,p.iambiccanon5)").attr("onclick", "swapLang(this)");
  $(".media-icon,i,li").attr("onmousedown", "stopSwap(this)");
  $(".media-icon,i,li").attr("onmouseout", "resumeSwap(this)");
  serviceLanguageCells('left').css("background-color", "#FFF7E6");
  serviceLanguageCells('right').css("display", "none");
  $("td").css("border", "0");

  languageView = 'gr';
  showCoverAndCreditsLanguage(languageView);
  markLanguageView(languageView);

  displayingBilingual = false;
}

function showAll() {
  $("div.media-group-empty").css("display", "none");
  $("tr").removeAttr("onclick");
  $(".media-icon,i,li").removeAttr("onmousedown", "stopSwap(this)");
  $(".media-icon,i,li").removeAttr("onmouseout", "resumeSwap(this)");
  $("td").css("display", "");
  $("td").css("border", "");
  serviceLanguageCells('left').css("background-color", "#FBF0D9");

  languageView = 'both';
  showCoverAndCreditsLanguage(languageView);
  markLanguageView(languageView);

  displayingBilingual = true;
}

$.expr[':'].notext = function detectNoText(x) { return x.innerHTML && x.innerHTML.replace(/(<!--.*(?!-->))|\s+/g, '').length === 0 }

function notAvailable() {
  $('p.hymn:has(span.dummy)').removeClass("hymn").addClass("notavailable").text("This text was inaccessible at the time of publication or unavailable due to copyright restrictions.").css("background-color", "white");
}

$.expr[':'].noValue = function detectNoValue(x) {
  if ($(x).find("div.media-group").length > 0) {
    return false;
  } else if ($(x).text().trim().length === 0) {
    return true;
  } else {
    return false;
  }
};

function hideEmptyRows() {
  $("tr:noValue").css("display", "none");
}


function setViewPort() {
  viewport.setAttribute('content', 'width = ' + screen.width + ', user-scalable=yes');
}

function getLanguages() {
  return $("title").data("language");
}

function setLangVars() {
  if (indexPage) {
    lang1IsGreek = false;
    lang2IsGreek = false;
    bilingual = false;
  } else {
    var langs = getLanguages();
    if (langs.indexOf("-") > -1) {
      var parts = langs.split("-");
      lang1 = parts[0];
      if (parts.length > 0) {
        lang2 = parts[1];
      } else {
        lang2 = "";
      }
      lang1IsGreek = (lang1.indexOf("Greek") > -1);
      lang2IsGreek = (lang2.indexOf("Greek") > -1);
    } else {
      lang1 = langs;
      lang1IsGreek = (lang1.indexOf("Greek") > -1);
      lang2 = "";
    }
  }
}

function showInfo() {
  alert(
    "Device=" + navigator.userAgent
    + "\nscreen.height=" + screen.height
    + "\nscreen.width=" + screen.width
    + '\nwindow.height=' + jQuery(window).height()
    + " \nwindow.width=" + jQuery(window).width()
  );
}


function getClock() {
  d = new Date();
  nhour = d.getHours();
  nmin = d.getMinutes();
  if (nhour == 0) {
    ap = " AM";
    nhour = 12;
  } else if (nhour <= 11) {
    ap = " AM";
  } else if (nhour == 12) {
    ap = " PM";
  } else if (nhour >= 13) {
    ap = " PM";
    nhour -= 12;
  }
  if (nmin <= 9) {
    nmin = "0" + nmin;
  }
  $('#clockbox').text(nhour + ":" + nmin + ap);
  setTimeout("getClock()", 1000);
};

$(window).bind("load", function () {
  $("span.media-icon").attr("title", "Open Lang 2 Western");
  $("span.media-icon-audio").attr("title", "Open Lang 2 Audio");
  $('.content').css('top', parseInt($('.navbar').css("height")) + 10);
  $('#accordion').on('show.bs.collapse', function () {
    if (active) $('#accordion .in').collapse('hide');
  });
  $('body').on('touchstart.dropdown', '.dropdown-menu', function (e) {
    e.stopPropagation();
  });

});

function offsetContent() {
  $(".content").css('top', $(".agesMenu").height());
  if (indexPage) {
    $(".index-content").css('top', $(".agesMenu").height() + 15);
  }
}

function resizeNume(size) {
  var byz = $(".byzscore");
  if (byz.length > 0) {
    byz.css('height', adjustedFontSize);
    byz.css('width', adjustedFontSize * 1.3);
  }
}
function setFontTo(size) {
  adjustedFontSize = parseFloat(adjustedFontSize, 10) * size;
  elements.css('font-size', adjustedFontSize);
  //	resizeMenuIcons();
}

function resizeMenuIcons() {
  var menuFont = 25;
  var portrait = (window.innerHeight > window.innerWidth);
  var menuScaler = 1.0;

  if (isMobile.Android()) {
    if (portrait) {
      menuScaler = 2;
    } else {
      menuScaler = 1.5;
    }
  } else if (isMobile.iOS()) {
    if (isMobile.iPhone()) {
      if (indexPage) {
        if (portrait) {
          menuScaler = 1;
        } else {
          menuScaler = .7;
        }
      } else {
        if (displayingBilingual) {
          if (portrait) {
            menuScaler = 3;
          } else {
            menuScaler = 2;
          }
        } else {
          if (portrait) {
            menuScaler = 1.5;
          } else {
            menuScaler = .9;
          }
        }
      }
    } else if (isMobile.iPad()) {
      if (portrait) {
        menuScaler = 1;
      } else {
        menuScaler = .7;
      }
    }
  } else { // desktop
    if (indexPage) {
      if (portrait) {
        menuScaler = .5;
      } else {
        menuScaler = .5;
      }
    } else {
      if (displayingBilingual) {
        if (portrait) {
          menuScaler = .5;
        } else {
          menuScaler = .5;
        }
      } else {
        if (portrait) {
          menuScaler = .5;
        } else {
          menuScaler = .5;
        }
      }
    }
  }
  $("i.ages-menu-link, ul.jqm-dropdown-menu").css("font-size", (menuFont * menuScaler + "pt"));
  offsetContent();
}
$(window).on('resize orientationChanged', function () {
  return false;
});

$(document).ready(function () {
  $('.collapse').collapse();
  adjustedFontSize = $("body").css('font-size');

  /* Remove Content from Dropdown Menu */
  $('div#jqm-dropdown-pages > ul > li:eq(10)').remove(); // help
  $('div#jqm-dropdown-pages > ul > li:eq(9)').remove(); // hr
  $('div#jqm-dropdown-pages > ul > li:eq(8)').remove(); // browser info link
  $('div#jqm-dropdown-pages > ul > li:eq(7)').remove(); // hr
  $('div#jqm-dropdown-pages > ul > li:eq(6)').remove(); // donate link
  // Change Dropdown Menu items
  $('div#jqm-dropdown-pages > ul > li:eq(2)').html('<a href="parish.html" target="_blank"><i class="fa fa-list-alt">&nbsp;Today\'s Services</i></a>');
  $('div#jqm-dropdown-pages > ul > li:eq(1)').html('<a href="booksindex.html"><i class="fa fa-arrows">&nbsp;Music, Sacraments, Other</i></a>');
  $('div#jqm-dropdown-pages > ul > li:eq(0)').html('<a href="servicesindex.html"><i class="fa fa-calendar">&nbsp;Services Calendar</i></a>');

  if (getLanguages()) {
    setLangVars();
  }

  if ($(".panel-group").length > 0) {
    indexPage = true;
  }
  if (isMobile.any()) {
    $(".clockbox").remove();
    // Phones/tablets: menu icons large enough to tap; on narrow screens the
    // find box gets its own row (see .ages-menu-phone in css/alwb.css)
    $(".agesMenu").addClass('ages-menu-phone');
  }

  getClock();
  elements = $(".content");

  // Increase Font Size
  $(".increaseFont").click(function () {
    setFontTo(1.2);
    resizeNume();
    return false;
  });
  // Decrease Font Size
  $(".decreaseFont").click(function () {
    setFontTo(0.8);
    resizeNume();
    return false;
  });

  $('.dayMode').toggle(); // Added

  // Day / Night Mode: Night adds .night-mode to <html> and css/alwb.css applies the
  // night colors; Day removes it, so every element returns to its own colors.
  // (Writing colors onto every element, as before, left all text black and the
  // Greek column unshaded after returning to Day Mode.)
  $(".dayMode").click(function () {
    document.documentElement.classList.remove('night-mode');

    $('.dayMode').toggle(); // Added
    $('.nightMode').toggle(); // Added

    return false;
  });

  $(".nightMode").click(function () {
    document.documentElement.classList.add('night-mode');

    $('.dayMode').toggle(); // Added
    $('.nightMode').toggle(); // Added

    return false;
  });


  setupLanguageViewButtons();

  $.fn.visible = function () {
    return this.css('visibility', 'visible');
  };

  $.fn.invisible = function () {
    return this.css('visibility', 'hidden');
  };

  $.fn.visibilityToggle = function () {
    return this.css('visibility', function (i, visibility) {
      return (visibility == 'visible') ? 'hidden' : 'visible';
    });
  };

  $(".versionMode").click(function () {
    $("span.versiondesignation").visibilityToggle();
    $("p.source").visibilityToggle();
    $("p.source0").visibilityToggle();
    return false;
  });

  /*******************
  // --- 1. Core Scrolling Function ---
  /**
   * NOTE: The function 'scrollToTop()' is assumed to be defined elsewhere in this same file.
   * We are removing its definition here to prevent duplication, but the call in setupTopModeButtonListener 
   * will work because it is available in the global scope (or module scope if using modules).
   */


  // --- 2. Button Insertion Function (Simplified) ---
  /**
   * Inserts the 'topMode' button immediately after the element with the class 'versionMode'.
   */
  function insertTopModeButton() {
    // Find the existing element to insert after.
    const existingElement = document.querySelector('.versionMode');

    // Define the HTML for the new button, now including the 'title' attribute for the hover tooltip.
    const newButtonHTML = `
        <a href="#" class="topMode" title="Scroll to Top">
            <i class="fa fa-arrow-up topMode ages-menu-link"></i>
        </a>
    `;

    // Insert the new HTML after the existing element, if found.
    if (existingElement) {
      existingElement.insertAdjacentHTML('afterend', newButtonHTML.trim());
    }
  }
  // --- 3. Setup and Event Listener Binding ---
  /**
   * Finds the newly inserted button and attaches the click event listener 
   * to execute the existing scrollToTop() function.
   */
  function setupTopModeButtonListener() {
    // 1. Call the function to ensure the button is in the DOM.
    insertTopModeButton();

    // 2. Find the new button using its class selector.
    const topButton = document.querySelector('.topMode');

    // 3. Attach the event listener.
    if (topButton) {
      // When clicked, prevent the default anchor action and call the existing scrollToTop() function.
      topButton.addEventListener('click', (event) => {
        event.preventDefault();
        // Call the function that already exists in your script
        scrollToTop();
      });
    }
  }
  // --- Execute Setup (Using 'document ready' pattern) ---
  (function () {
    if (document.readyState === 'loading') {
      // If the document is still loading, wait for the DOMContentLoaded event.
      document.addEventListener('DOMContentLoaded', setupTopModeButtonListener);
    } else {
      // If the script is loaded after the DOM is ready, execute immediately.
      setupTopModeButtonListener();
    }
  })();

  /************************************************ */

  // function setCookie(cname, cvalue, exdays) {
  //     var d = new Date();
  //     d.setTime(d.getTime() + (exdays*24*60*60*1000));
  //     var expires = "expires="+d.toUTCString();
  //     document.cookie = cname + "=" + cvalue + "; " + expires;
  // }
  // function getCookie(cname) {
  //     var name = cname + "=";
  //     var ca = document.cookie.split(';');
  //     for(var i=0; i<ca.length; i++) {
  //         var c = ca[i];
  //         while (c.charAt(0)==' ') c = c.substring(1);
  //         if (c.indexOf(name) == 0) return c.substring(name.length,c.length);
  //     }
  //     return "";
  // }
  // show_media = getCookie('showmedialinks');
  // show_media = "block";

  // if (!isMobile.iPad()) {
  //   // $('a.versionMode').after('<a href="#" class="mediaMode"><i class="fa fa-music mediaMode ages-menu-link"></i></a>');
  //   // $('.mediaMode').click(function() {
  //   //   $('.media-group').toggle();
  //   //   var media_val = $('.media-group:first').css('display');
  //   //   setCookie('showmedialinks',media_val,100);
  //   //   return false;
  //   // });	
  //   $('.media-group').toggle();
  //   if (show_media == "none") {
  //     $('.media-group').hide();
  //   } else if(show_media == "block") {
  //     $('.media-group').show();
  //   }
  // }

  // Test to see if this is an extended service file
  if ((window.location.href.indexOf('ma2') >= 0) || (window.location.href.indexOf('MA2') >= 0)) {
    $('body').append('<div class="pref-panel"><h2>Service Preferences</h2></div>')

    $('a.versionMode').after('<a href="#" class="prefMode"><i class="fa fa-list-ul prefMode ages-menu-link"></i></a>');

    // Check for Eothinon Gospel
    var has_eothinon_gospel = false;
    if ($('.bmc_eothinongospel_position1').length > 0) {
      has_eothinon_gospel = true;
    }

    // Determine which canons are present
    var opt_class_list = [];
    var opt_list = [];
    $('[class^="bmc_"]').each(function () {

      var class_name = $(this).attr('class');
      var class_text = $(this).text();
      if (opt_class_list.indexOf(class_name) == -1) {
        opt_class_list.push(class_name);
        opt_list.push({ class: class_name, text: class_text });
      }
    });

    var canon_list = [];
    for (var i = 0; i < opt_class_list.length; i++) {
      var ode1_index = opt_class_list[i].indexOf("ode1_");
      if (ode1_index >= 0) {
        canon_list.push(opt_class_list[i].substr(ode1_index + 5));
      }
    };

    var spacer_text = "<div class='pref-spacer'></div>";

    $(".pref-panel").append("<div class='pref-opts'></div>");
    $(".pref-opts").append("<div class='pref-instructions'><p class='dialog'>" +
      "The pre-selected default preferences will display the Matins service as it is in the regular Matins file. Use this panel to choose which parts of the canon to display, and also the position of the " +
      "Kontakia and Katavasias, and whether or not to display end litanies and dismissal. Certain selections will make others inaccesible, to prevent mistakes. </p><p class='dialog'>There is no longer the option to reposition the Sunday Eothinon Gospel. Only the order used by the EP and GOA is provided.</p>" +
      "<p class='dialog'>Once you have " +
      " selected your preferences, click Apply. You will then be taken to the text of the service. If you want to change " +
      "your preferences, click on the Preferences Button on the right hand corner of the left frame.</p>" +
      "<p>PDF EXPORT AND PRINT</p><p class='dialog'>To print the customized service as it appears in " +
      "your browser in the left frame, after you apply your options, use the print button at the top of the customized service. The iPad app does not yet support printing of the customized text.</p></div>");

    // 1. Append the Apply button
    $(".pref-opts").append('<div class="pref-closer">Apply</div>');

    // 2. Append the Matins Ordinary checkbox immediately after Apply
    var isMatinsChecked = localStorage.getItem("pref_matinsOrdinary") === "true";
    var matinsCheckedAttr = isMatinsChecked ? " checked" : "";

    $(".pref-opts").append(
      spacer_text +
      "<div class='pref-left'><label for='cb-matinsOrdinary'>Matins Ordinary</label></div>" +
      "<div class='pref-right'><input id='cb-matinsOrdinary' type='checkbox'" + matinsCheckedAttr + "></div>"
    );

    var prev_ode = null; var cur_ode = null;
    opt_list.forEach(function (item) {
      var className = item.class;
      var dispText = item.text;
      if (className.indexOf('bmc_eothinongospel_position1') == 0) {
        var gospel_label1 = $('.bmc_eothinongospel_position1:first').text();
        $('.pref-opts').append("<div class='pref-left'><label for='radio-eothinon-1'>" + gospel_label1 + "</label></div>"
          + "<div class='pref-right'><input id='radio-eothinon-1' type='radio' name='radio-eothinon'></div>");
      } else if (className.indexOf('bmc_eothinongospel_position2') == 0) {
        var gospel_label2 = $('.bmc_eothinongospel_position2:first').text();
        $(".pref-opts").append("<div class='pref-left'><label for='radio-eothinon-2'>" + gospel_label2 + "</label></div>"
          + "<div class='pref-right'><input id='radio-eothinon-2' type='radio' name='radio-eothinon'></div>");

      } else if (className.indexOf('bmc_magnificat') == 0) {
        if (className.indexOf('modeofcanon') >= 0) {
          $(".pref-opts").append(spacer_text + "<div class='pref-left'><label for='radio-mag-modeofcanon'>" + dispText + "</label></div>"
            + "<div class='pref-right'><input id='radio-mag-modeofcanon' type='radio' name='radio-magnificat'></div>");
        } else if (className.indexOf('modeokatavasia') >= 0) {
          $(".pref-opts").append(spacer_text + "<div class='pref-left'><label for='radio-mag-katavasia'>" + dispText + "</label></div>"
            + "<div class='pref-right'><input id='radio-mag-katavasia' type='radio' name='radio-magnificat'></div>"
            + spacer_text);
        }
      } else {
        var idx = className.indexOf('ode');
        if (idx > 0) {
          cur_ode = className.slice(idx + 3, idx + 4);
        }
        if ((cur_ode !== prev_ode) || (className.indexOf('litany') >= 0)) {
          $(".pref-opts").append(spacer_text);
        }

        prev_ode = cur_ode;

        if (className.indexOf('matins_end_no_dismissal') >= 0) {
          $hr = $('<hr>').css({ 'border': '1px solid #555', 'width': '80%' });
          $('.pref-opts').append($hr);
        }

        if (className !== 'bmc_matins_dismissal') {
          $('.pref-opts').append(make_checkbox(className, dispText));
        }

        if ((className == "bmc_ode3_litany") ||
          (className == "bmc_ode6_litany") ||
          (className == "bmc_ode8_katavasia")) {
          $(".pref-opts").append(spacer_text);
        }
      }
    });

    function make_checkbox(className, dispText) {
      var cb_id = "cb_" + className.slice(4);
      var out_html = "<div class='pref-left'><label for='" + cb_id + "'>" + dispText + "</label></div>"
        + "<div class='pref-right'><input id='" + cb_id + "' type='checkbox'></div>";
      var $cb = $("<input>", { type: 'checkbox', id: cb_id });
      var $right = $("<div></div>").addClass('pref-right').append($cb);
      var $left = $('<div></div>').addClass('pref-left');
      var $label = $('<label></label>').text(dispText).attr('for', cb_id);
      $left.append($label);
      var $container = $('<div></div>').append($left).append($right);
      return $container;
    }

    $(".pref-opts").append("<div class='pref-closer'>Apply</div>");

    // Add print and services preference links
    if (!isMobile.iPad())
      //  $(".content").prepend('<p class="print-btn"><a href="#" class="print-service"><i class="fa fa-print" title="Print this frame"></i></a></p>');
      $(".content").prepend('<p class="print-btn"><a style="cursor: pointer;" onclick="performUnifiedExport(\'pdf\'); return false;"><i class="fa fa-print" title="Print this frame"></i></a></p>');

    $(".content").prepend('<p class="print-btn"><a href="#" class="prefMode"><i class="fa fa-list-ul prefMode" title="Open service preferences"></i></a></p>');

    // Bind click functions for Eothinon Gospels
    $("#radio-eothinon-1, #radio-eothinon-2").click(function () {
      show_eothinon(this.id.slice(-1));
    });

    // Bind click functions for Kontakion
    $('#cb_kontakion_position1, #cb_kontakion_position2, #cb_kontakion_position12').click(function () {
      var kNum = parseInt(this.id.split('_')[2].slice(8));
      show_kontakion(kNum, this.checked);
      if (kNum == 12) {
        show_kontakion(1, false);
        show_kontakion(2, false);
        $("#cb_kontakion_position1").prop("checked", false);
      } else if ((kNum == 1) || (kNum == 2)) {
        //} else if (kNum == 1) {
        show_kontakion(12, false);
        $("#cb_kontakion_position12").prop("checked", false);
      }
    });

    // Bind click functions for canon odes
    $('[id^="cb_ode"]').click(function () {
      if (this.checked) {
        $('tr:has(p.bmc_' + this.id.slice(3) + ')').nextUntil('tr:has(p.emc_' + this.id.slice(3) + ')').show();
      } else {
        $('tr:has(p.bmc_' + this.id.slice(3) + ')').nextUntil('tr:has(p.emc_' + this.id.slice(3) + ')').hide();
      }

      if (this.id.indexOf('_katavasia') >= 0) {
        var test_katavasia = check_ode_katavasia();
        if (test_katavasia) {
          $('#cb_odes1345678_katavasia').prop('checked', false);
          $('tr:has(p.bmc_odes1345678_katavasia)').nextUntil('tr:has(p.emc_odes1345678_katavasia)').hide();
          $("#cb_odes1345678_katavasia").attr('disabled', true);
        } else {
          $('#cb_odes1345678_katavasia').attr('disabled', false);
        }
      }
    });

    // Bind click function for midode Kathisma
    $("#cb_ode3_kathisma").click(function () {
      if (this.checked) {
        $("tr:has(p.bmc_ode3_kathisma)").nextUntil('tr:has(p.emc_ode3_kathisma)').show();
      } else {
        $("tr:has(p.bmc_ode3_kathisma)").nextUntil('tr:has(p.emc_ode3_kathisma)').hide();
      }
    });

    // Bind click function for katavasia1345678
    $("#cb_odes1345678_katavasia").click(function () {
      if (this.checked) {
        $("tr:has(p.bmc_odes1345678_katavasia)").nextUntil('tr:has(p.emc_odes1345678_katavasia)').show();
      } else {
        $('tr:has(p.bmc_odes1345678_katavasia)').nextUntil('tr:has(p.emc_odes1345678_katavasia)').hide();
      }
    });

    // Bind click function for magnificat
    $("#radio-mag-katavasia, #radio-mag-modeofcanon").click(function () {
      if (this.id == "radio-mag-katavasia") {
        $("tr:has(p.bmc_magnificat_modeokatavasia)").nextUntil("tr:has(p.emc_magnificat_modeofkatavasia)").show();
        $("tr:has(p.bmc_magnificat_modeofcanon)").nextUntil("tr:has(p.emc_magnificat_modeofcanon)").hide();
      } else if (this.id == "radio-mag-modeofcanon") {
        $("tr:has(p.bmc_magnificat_modeofcanon)").nextUntil("tr:has(p.emc_magnificat_modeofcanon)").show();
        $("tr:has(p.bmc_magnificat_modeokatavasia)").nextUntil("tr:has(p.emc_magnificat_modeofkatavasia)").hide();
      }
    });

    // Bind click functions for showing and hiding Service Preferences panel
    $('.prefMode').click(function (ev) {
      ev.preventDefault();
      $(".pref-panel").show();
    });

    $('.pref-closer').click(async function () {
      const includeOrdinary = $("#cb-matinsOrdinary").is(":checked");

      // Store preference state
      localStorage.setItem("pref_matinsOrdinary", includeOrdinary);

      if (includeOrdinary) {
        // If not already fetched/swapped, run your fetch & swap block
        await loadAndSwapMatinsOrdinary();
      } else {
        // Purge rows between markers cleanly
        await removeMatinsOrdinarySections();
      }

      $(".pref-panel").hide();
    });

    // Bind click functions for dismissal options
    $('#cb_matins_end_no_dismissal').click(function () {
      if (this.checked) {
        $('tr:has(p.bmc_matins_end_no_dismissal)').nextUntil('tr:has(p.emc_matins_end_no_dismissal)').show();
        $('tr:has(p.bmc_matins_end_before_dismissal)').nextUntil('tr:has(p.emc_matins_end_before_dismissal)').hide();
        $('tr:has(p.bmc_matins_dismissal)').nextUntil('tr:has(p.emc_matins_dismissal)').hide();
        $('tr:has(p.bmc_matins_close)').nextUntil('tr:has(p.emc_matins_close)').hide();
        if ($('#cb_matins_end_before_dismissal').prop('checked'))
          $('#cb_matins_end_before_dismissal').click();
      } else {
        $('tr:has(p.bmc_matins_end_no_dismissal)').nextUntil('tr:has(p.emc_matins_end_no_dismissal)').hide();
      }
    });
    $('#cb_matins_end_before_dismissal').click(function () {
      if (this.checked) {
        $('tr:has(p.bmc_matins_end_before_dismissal)').nextUntil('tr:has(p.emc_matins_end_before_dismissal)').show();
        $('tr:has(p.bmc_matins_dismissal)').nextUntil('tr:has(p.emc_matins_dismissal)').show();
        // Hide dismissal 1 if it's visible
        if ($('#cb_matins_end_no_dismissal').prop('checked')) {
          $('#cb_matins_end_no_dismissal').click();
        }
      } else {
        $('tr:has(p.bmc_matins_end_before_dismissal)').nextUntil('tr:has(p.emc_matins_end_before_dismissal)').hide();
        $('tr:has(p.bmc_matins_dismissal)').nextUntil('tr:has(p.emc_matins_dismissal)').hide();
      }
    });
    $('#cb_matins_close').click(function () {
      console.log("cb clicked!");
      if (this.checked) {
        $('tr:has(p.bmc_matins_close)').nextUntil('tr:has(p.emc_matins_close)').show();
      } else {
        $('tr:has(p.bmc_matins_close)').nextUntil('tr:has(p.emc_matins_close)').hide();
      }
    })

    // Make it look like a default service
    hide_all_canons();
    show_kontakion(1, false);
    show_kontakion(2, false);
    $("#cb_kontakion_position12").click();
    $("#radio-eothinon-2").click();
    $("#cb_odes1345678_katavasia").click();
    $("#cb_ode9_katavasia").click();
    $('#cb_ode9_katavasia').prop('disabled', true);
    $('tr:has(p.bmc_matins_end_no_dismissal)').nextUntil('tr:has(p.emc_matins_end_no_dismissal)').hide();
    $('tr:has(p.bmc_matins_end_before_dismissal)').nextUntil('tr:has(p.emc_matins_end_before_dismissal)').hide();
    $('tr:has(p.bmc_matins_dismissal)').nextUntil('tr:has(p.emc_matins_dismissal)').hide();
    $('tr:has(p.bmc_matins_close)').nextUntil('tr:has(p.emc_matins_close)').hide();
    $('tr:has(p.bmc_magnificat_modeokatavasia)').nextUntil('tr:has(p.emc_magnificat_modeofkatavasia)').hide();
    $('tr:has(p.bmc_magnificat_modeofcanon)').nextUntil('tr:has(p.emc_magnificat_modeofcanon)').hide();
    $("#radio-mag-katavasia").click();

    $('.pref-panel').show();

    $("tr:has(p[class^='bmc_'])").hide();
    $("tr:has(p[class^='emc_'])").hide();
    $("body").append('<div class="page-num-footer"></div>');
  }


  function hide_all_canons() {
    $('tr:has([class^="bmc_ode"])').each(function () {
      $(this).nextUntil('tr:has([class^="emc_ode"])').hide();
    });
  }

  function short_litany_html(ode_num) {
    if ($('.bmc_ode' + ode_num + '_litany').length > 0) {
      var p_label = $('.bmc_ode' + ode_num + '_litany:first').text();
      var out_html = "<div class='pref-left'><label for='cb-ode" + ode_num + "_litany'>" + p_label + "</label></div>"
        + "<div class='pref-right'><input id='cb-ode" + ode_num + "_litany' type='checkbox'></div>";
      return out_html;
    }
    return "";
  }


  // Show selected eothinon Gospel reading, hide the other
  function show_eothinon(num) {
    var show_gospel = num;
    var hide_gospel = num == 1 ? 2 : 1;
    $("tr:has(p.bmc_eothinongospel_position" + show_gospel + ")").nextUntil("tr:has(p.emc_eothinongospel_position" + show_gospel + ")")
      .show();
    $("tr:has(p.bmc_eothinongospel_position" + hide_gospel + ")").nextUntil("tr:has(p.emc_eothinongospel_position" + hide_gospel + ")")
      .hide();

  }

  function show_kontakion(num, showhide) {
    var show_kontak = num;
    if (showhide)
      $("tr:has(p.bmc_kontakion_position" + show_kontak + ")").nextUntil("tr:has(p.emc_kontakion_position" + show_kontak + ")").show();
    else
      $("tr:has(p.bmc_kontakion_position" + show_kontak + ")").nextUntil("tr:has(p.emc_kontakion_position" + show_kontak + ")").hide();
  }


  function check_ode_katavasia() {
    var ode_katavasia_shown = false;
    $('input[type=checkbox]').filter('[id$="katavasia"]').each(function () {
      if ((this.id.indexOf('ode9') < 0) && (this.checked) && (this.id.indexOf('odes1345678') < 0)) {
        ode_katavasia_shown = true;
      }
    });
    return ode_katavasia_shown;
  }

  // $('a.mediaMode').attr('data-toggle','tooltip');
  // $('a.mediaMode').attr('data-placement','bottom');
  // $('a.mediaMode').attr('title','Show/Hide media links')
  // $('[data-toggle="tooltip"]').tooltip({
  //   delay : {
  //     "hide" : 5000
  //   }
  // });
  // $('a.mediaMode').tooltip('show');
  // $('a.mediaMode').trigger('mouseout');

  if ($('.services-index-table').length > 0) { // Service index page
    var monthStr;
    switch (new Date().getMonth()) {
      case 0:
        monthStr = "January";
        break;
      case 1:
        monthStr = "February";
        break;
      case 2:
        monthStr = "March";
        break;
      case 3:
        monthStr = "April";
        break;
      case 4:
        monthStr = "May";
        break;
      case 5:
        monthStr = "June";
        break;
      case 6:
        monthStr = "July";
        break;
      case 7:
        monthStr = "August";
        break;
      case 8:
        monthStr = "September";
        break;
      case 9:
        monthStr = "October";
        break;
      case 10:
        monthStr = "November";
        break;
      case 11:
        monthStr = "December";
    }
    var yearStr = new Date().getFullYear();
    var dateString = monthStr + " " + yearStr;

    $('.index-month').each(function () {
      if ($(this).text() == dateString) {
        $("html, body").scrollTop($(this).offset().top - 50);
      }
    });
  }

  //  notAvailable();
  hideEmptyRows();

});


$(document).ready(function () {
  convertClassToId();
  //hideClassesForParish();
  insertVespersTOB();
  insertLiturgyTOB();
  insertVesperalLiturgyTOB();
  removeVesperalLiturgyMemorialService();
  matinsOrdinaryReady = fetchMatinsHTML();
  insertMatinsTOB();
  convertClassToId();
  hideCollapsibleSections();
});

/**
 * Moves the font size, Day/Night and Version/Source buttons from the agesMenu
 * bar into a third section of the "Go to..." dropdown, below Contact.
 * The existing <a>/<i> elements are moved (not rebuilt), so the click handlers
 * bound in the main $(document).ready block keep working.
 * Registered after that block so topMode/prefMode are already placed next to
 * .versionMode before it is moved.
 */
function moveDisplayModesToDropdown() {
  var menuList = document.querySelector('#jqm-dropdown-pages > ul.jqm-dropdown-menu');
  if (!menuList || menuList.querySelector('.display-modes-item')) return;

  var increaseLink = document.querySelector('.agesMenu > a.increaseFont');
  var decreaseLink = document.querySelector('.agesMenu > a.decreaseFont');
  var dayLink = document.querySelector('.agesMenu > a.dayMode');
  var nightLink = document.querySelector('.agesMenu > a.nightMode');
  var versionLink = document.querySelector('.agesMenu > a.versionMode');
  if (!increaseLink && !decreaseLink && !dayLink && !nightLink && !versionLink) return;

  // Match the icon size of the existing dropdown items
  var refIcon = menuList.querySelector('li > a > i.fa');
  var refFontSize = refIcon ? refIcon.style.fontSize : '';

  // Turn a toolbar icon link into a dropdown item: add a text label and
  // drop the toolbar icon styling
  function labelLink(link, label) {
    var icon = link.querySelector('i');
    if (icon) {
      icon.classList.remove('ages-menu-link');
      icon.style.fontSize = refFontSize;
      icon.appendChild(document.createTextNode(' ' + label));
    }
    link.title = label;
  }

  // Font size: one item per button, so each can be clicked repeatedly
  var fontItems = [];
  [[increaseLink, 'Larger Text'], [decreaseLink, 'Smaller Text']].forEach(function (pair) {
    if (!pair[0]) return;
    var item = document.createElement('li');
    item.className = 'display-modes-item';
    labelLink(pair[0], pair[1]);
    item.appendChild(pair[0]);
    fontItems.push(item);
  });

  // Day and Night share one item: only one of the two links is visible at a time
  var modeItem = document.createElement('li');
  modeItem.className = 'display-modes-item';
  if (dayLink) {
    labelLink(dayLink, 'Day Mode');
    modeItem.appendChild(dayLink);
  }
  if (nightLink) {
    labelLink(nightLink, 'Night Mode');
    modeItem.appendChild(nightLink);
  }

  var versionItem = document.createElement('li');
  versionItem.className = 'display-modes-item';
  if (versionLink) {
    labelLink(versionLink, 'Show/Hide Versions & Sources');
    versionItem.appendChild(versionLink);
  }

  var divider = document.createElement('li');
  divider.className = 'jqm-dropdown-divider';

  // Insert after Contact, or at the end of the menu if Contact is missing
  var contactLink = menuList.querySelector('a[href$="contact.html"]');
  var anchorItem = contactLink ? contactLink.closest('li') : null;
  var insertBefore = anchorItem ? anchorItem.nextSibling : null;
  [divider].concat(fontItems, [modeItem, versionItem]).forEach(function (item) {
    if (item.children.length > 0 || item === divider) {
      menuList.insertBefore(item, insertBefore);
    }
  });

  // The mode handlers return false (stopping the click from reaching the
  // dropdown's own close logic), so close the dropdown explicitly.
  // Font size items are left out on purpose: the dropdown stays open so the
  // text can be resized several steps in a row.
  $(modeItem).add(versionItem).find('.dayMode, .nightMode, .versionMode').on('click', function () {
    $(document).jqmdropdown('hide');
  });

  // The menu bar is now narrower/shorter; re-align the content below it
  if (typeof offsetContent === 'function') offsetContent();
}

$(document).ready(moveDisplayModesToDropdown);

/**
 * buildMode: Service Builder button for daily service pages.
 * Works like the ma2 Preferences (prefMode) button: it opens a full-page
 * overlay holding the Service Builder panel for the page's kind of service.
 * "Apply Changes" in the panel updates the service and stays open (for export);
 * "Return to service" applies any pending changes and closes the overlay.
 *
 * Each panel is its own small page (e.g. sb-panel-liturgy.html) shown in a
 * frame, so the Service Builder scripts and service-builder.css run separately
 * from alwb.js (e.g. service-builder.css would restyle the whole page).
 * The panel changes this page through js/sb/sb-embed.js.
 *
 * Switched off until the build panels are ready; set to true to show the button.
 */
var ENABLE_BUILD_MODE_BUTTON = true;

/**
 * The Service Builder panel pages. 'page' is relative to /dcs/ (the pages'
 * <base href>). 'label' is the panel's switch button (e.g. Standard |
 * Hierarchical | Consecration); switching reloads the service as published
 * with that panel open.
 */
var BUILD_PANEL_PAGES = {
  li: { page: 'sb-panel-liturgy.html', title: 'Divine Liturgy', label: 'Standard' },
  hli: { page: 'sb-panel-hliturgy.html', title: 'Hierarchical Divine Liturgy', label: 'Hierarchical' },
  cli: { page: 'sb-panel-consecrationliturgy.html', title: 'Consecration Liturgy', label: 'Consecration' },
  ma: { page: 'sb-panel-matins.html', title: 'Matins', label: 'Standard' },
  hma: { page: 'sb-panel-hmatins.html', title: 'Hierarchical Matins', label: 'Hierarchical' },
  ve: { page: 'sb-panel-vespers.html', title: 'Vespers', label: 'Standard' },
  hve: { page: 'sb-panel-hvespers.html', title: 'Hierarchical Vespers', label: 'Hierarchical' },
  pl1: { page: 'sb-panel-presanctified.html', title: 'Presanctified Liturgy', label: 'Standard' },
  vl: { page: 'sb-panel-vesperalliturgy.html', title: 'Vesperal Liturgy', label: 'Standard' },
  hvl: { page: 'sb-panel-hvesperalliturgy.html', title: 'Hierarchical Vesperal Liturgy', label: 'Hierarchical' },
  other: { page: 'sb-panel-other.html', title: 'Other Services', label: 'Standard' },
  // No customization: export / print only
  export: { page: 'sb-panel-export.html', title: 'Export and Print', label: 'Export' }
};

/**
 * One entry per service code, i.e. the folder name in the service path
 * (/h/s/YYYY/MM/DD/<code>/...): the panels it may use, the first being the one
 * the menu button opens. Only the codes listed get a panel: e.g. the Liturgy
 * panels are for li, li4 and li6, not li2 or li3.
 * Services without an entry get no buildMode button.
 */
var BUILD_PANELS = {
  li: ['li', 'hli', 'cli'],
  li4: ['li', 'hli', 'cli'],
  li6: ['li', 'hli', 'cli'],
  // ma2 has its own customization (Preferences) and is not listed
  ma: ['ma', 'hma'],
  ma3: ['ma', 'hma'],
  ma4: ['ma', 'hma'],
  ma5: ['ma', 'hma'],
  ma6: ['ma', 'hma'],
  em: ['ma', 'hma'], // Matins in the evening (Holy Week)
  ve: ['ve', 'hve'],
  ve2: ['ve', 'hve'],
  ve4: ['ve', 'hve'],
  ve5: ['ve', 'hve'],
  ve6: ['ve', 'hve'],
  // A Hierarchical Presanctified panel may be added later
  pl1: ['pl1'],
  vl: ['vl', 'hvl'],
  vl2: ['vl', 'hvl'],
  // Metropolis and Parish only (as for mo / co, see BUILD_PANEL_PATTERNS)
  h1: ['other'],
  h36: ['other'],
  h6: ['other'],
  h9: ['other'],
  h92: ['other'],
  li2: ['other'], // Liturgy Variables / Antiphons
  li3: ['other'], // Liturgy Variables / Typika and Beatitudes
  li5: ['other'],
  li7: ['other'],
  sv: ['other'],
  sv3: ['other'],
  ma8: ['other'], // Matins as served at Holy Cross seminary
  // Services and files that need no customization (export / print only)
  h91: ['export'],
  pl2: ['export'],
  li9: ['export'],
  em3: ['export'] // Lamentations, complete text
};

/**
 * Families of service codes that share a panel, checked when the code has no
 * entry in BUILD_PANELS: mo, mo1, mo2, ... and co, co1, co2, ... use the
 * "Other" panel (Metropolis and Parish, export).
 */
var BUILD_PANEL_PATTERNS = [
  { test: /^mo\d*$/, panels: ['other'] },
  { test: /^co\d*$/, panels: ['other'] }
];

function getBuildPanelIds(serviceCode) {
  if (BUILD_PANELS[serviceCode]) return BUILD_PANELS[serviceCode];
  for (var i = 0; i < BUILD_PANEL_PATTERNS.length; i++) {
    if (BUILD_PANEL_PATTERNS[i].test.test(serviceCode)) return BUILD_PANEL_PATTERNS[i].panels;
  }
  return null;
}

// The panels offered on this page (set by insertBuildModeButton)
var buildPanelIds = [];

// Called by the panel (sb-embed.js) to show its switch buttons
function getBuildPanelChoices() {
  return buildPanelIds.map(function (id) {
    var page = BUILD_PANEL_PAGES[id];
    return { id: id, title: page.title, label: page.label || page.title };
  });
}

/**
 * "Switch to ..." in a panel: reloads the service as published (the two panels
 * change the same sections differently, so they must not be mixed) and opens
 * the other panel, keeping the G / B / E view. The choice travels in the
 * address (?sbpanel=hli&sbview=en) and is removed again after the reload.
 */
function switchBuildPanel(panelId) {
  var url = new URL(window.location.href);
  url.searchParams.set('sbpanel', panelId);
  if (languageView !== 'both') url.searchParams.set('sbview', languageView);
  else url.searchParams.delete('sbview');
  window.location.replace(url.toString());
}

// Created on first open and kept afterwards, so the panel keeps its selections
function openBuildPanel(config) {
  var panel = document.getElementById('sb-build-panel');
  if (!panel) {
    // Full-page overlay, like the ma2 .pref-panel, in the Service Builder's own colors
    panel = document.createElement('div');
    panel.id = 'sb-build-panel';
    panel.style.cssText = 'display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%;' +
      'z-index: 2000; background-color: #f4f7f6; flex-direction: column;';

    var header = document.createElement('div');
    header.style.cssText = 'display: flex; align-items: center; justify-content: space-between;' +
      'padding: 10px 20px; background: #fff; border-bottom: 2px solid #a91827; font-family: sans-serif;';

    var heading = document.createElement('span');
    heading.textContent = config.title;
    heading.style.cssText = 'color: #a91827; font-size: 14pt; font-weight: bold;';
    header.appendChild(heading);

    var closeLink = document.createElement('a');
    closeLink.id = 'sb-build-panel-return';
    closeLink.href = '#';
    closeLink.textContent = 'Return to service';
    closeLink.style.cssText = 'color: #a91827; text-decoration: underline; padding: 10px 0 10px 15px;';
    closeLink.addEventListener('click', function (event) {
      event.preventDefault();
      returnToService();
    });
    header.appendChild(closeLink);
    panel.appendChild(header);

    var frame = document.createElement('iframe');
    frame.src = config.page;
    frame.title = config.title + ' options';
    frame.style.cssText = 'flex: 1; width: 100%; border: 0; display: block;';
    panel.appendChild(frame);

    document.body.appendChild(panel);
  }
  // Start below the menu bar so it stays usable (its list button closes the panel)
  var menuBar = document.querySelector('.agesMenu');
  var menuHeight = menuBar ? menuBar.getBoundingClientRect().bottom : 0;
  panel.style.top = menuHeight + 'px';
  panel.style.height = 'calc(100% - ' + menuHeight + 'px)';
  panel.style.display = 'flex';
}

function closeBuildPanel() {
  var panel = document.getElementById('sb-build-panel');
  if (panel) panel.style.display = 'none';
}

// "Return to service" (and the menu's list button): applies any changes chosen
// in the panel but not yet applied, then closes the panel
async function returnToService() {
  var frame = document.querySelector('#sb-build-panel iframe');
  var panelWindow = frame ? frame.contentWindow : null;
  if (panelWindow && typeof panelWindow.sbApplyPendingChanges === 'function') {
    try {
      await panelWindow.sbApplyPendingChanges();
    } catch (error) {
      console.error('[buildMode] Could not apply the panel changes:', error);
    }
  }
  closeBuildPanel();
}

// Called by the panel (sb-embed.js) whenever its choices change or are applied
function setBuildPanelPending(pending) {
  var returnLink = document.getElementById('sb-build-panel-return');
  if (returnLink) returnLink.textContent = pending ? 'Apply changes and return to service' : 'Return to service';
}

// Service code from a daily service path, e.g. /h/s/2026/09/30/li3/gr-en/index.html -> 'li3'
function getServiceCode() {
  var match = window.location.pathname.match(/\/h\/s\/\d{4}\/\d{2}\/\d{2}\/([a-z]+\d*)\//i);
  return match ? match[1].toLowerCase() : null;
}

/**
 * Rollout notice: a small box under the Build / Print button, pointing at it,
 * explaining what it is for. Closed with its ×, or by using the button; once
 * closed it stays closed in that browser (one notice for Build, one for Print).
 * Set to false to stop showing it after the rollout.
 */
var ENABLE_BUILD_MODE_NOTICE = true;

function showBuildModeNotice(button, kind, messageHTML) {
  if (!ENABLE_BUILD_MODE_NOTICE) return;
  var storageKey = 'dcsBuildModeNotice.' + kind;
  try {
    if (localStorage.getItem(storageKey) === 'closed') return;
  } catch (error) { /* storage blocked: show it anyway */ }

  var menuBar = document.querySelector('.agesMenu');
  if (!menuBar || document.getElementById('build-mode-notice')) return;

  if (!document.getElementById('build-mode-notice-styles')) {
    var style = document.createElement('style');
    style.id = 'build-mode-notice-styles';
    // Inside .agesMenu, so Night Mode leaves its colors alone
    style.textContent =
      '#build-mode-notice { position: fixed; z-index: 2100; box-sizing: border-box; width: 300px; max-width: calc(100vw - 16px);' +
      '  padding: 12px 34px 12px 14px; background: #ffffff !important; color: #333333 !important; border: 2px solid #a91827;' +
      '  border-radius: 6px; box-shadow: 0 4px 14px rgba(0,0,0,0.25); font: 15px/1.4 Arial, Helvetica, sans-serif; text-align: left; }' +
      '#build-mode-notice b { color: #a91827 !important; }' +
      '#build-mode-notice .notice-arrow { position: absolute; top: -10px; width: 16px; height: 16px; margin-left: -8px;' +
      '  background: #ffffff !important; border-left: 2px solid #a91827; border-top: 2px solid #a91827; transform: rotate(45deg); }' +
      '#build-mode-notice .notice-close { position: absolute; top: 4px; right: 6px; width: 28px; height: 28px; padding: 0;' +
      '  border: 0; background: transparent !important; color: #a91827 !important; font: bold 22px/28px Arial, sans-serif; cursor: pointer; }';
    document.head.appendChild(style);
  }

  var notice = document.createElement('div');
  notice.id = 'build-mode-notice';
  notice.setAttribute('role', 'note');
  notice.innerHTML = '<span class="notice-arrow"></span>' + messageHTML +
    '<button type="button" class="notice-close" aria-label="Close this notice" title="Close">&times;</button>';
  notice.dataset.storageKey = storageKey;
  notice.querySelector('.notice-close').addEventListener('click', function () {
    closeBuildModeNotice(true);
  });
  menuBar.appendChild(notice);

  // Just below the button, the arrow pointing at its middle, the box kept on screen
  function place() {
    var rect = button.getBoundingClientRect();
    var middle = rect.left + rect.width / 2;
    var width = notice.offsetWidth;
    var left = Math.max(8, Math.min(middle - width + 40, window.innerWidth - width - 8));
    notice.style.top = (rect.bottom + 12) + 'px';
    notice.style.left = left + 'px';
    notice.querySelector('.notice-arrow').style.left = (middle - left) + 'px';
  }
  place();
  // Again once the menu bar has finished changing (e.g. the find box mounts)
  setTimeout(place, 500);
  window.addEventListener('resize', place);
  notice.placeNotice = place;
}

// remember: true when the visitor closed it (×) or used the button
function closeBuildModeNotice(remember) {
  var notice = document.getElementById('build-mode-notice');
  if (!notice) return;
  if (remember) {
    try {
      localStorage.setItem(notice.dataset.storageKey, 'closed');
    } catch (error) { /* storage blocked: it shows again next time */ }
  }
  window.removeEventListener('resize', notice.placeNotice);
  notice.parentNode.removeChild(notice);
}

function insertBuildModeButton() {
  if (!ENABLE_BUILD_MODE_BUTTON) return;

  var serviceCode = getServiceCode();
  if (!serviceCode) return; // not a daily service page

  var menuBar = document.querySelector('.agesMenu');
  // ma2 pages already have their own Preferences button in this spot
  if (!menuBar || menuBar.querySelector('.buildMode, .prefMode')) return;

  var panelIds = getBuildPanelIds(serviceCode);
  if (!panelIds) return; // no panel for this service
  buildPanelIds = panelIds;

  // After a "Switch to ..." reload: open that panel, in the view the user had
  var params = new URLSearchParams(window.location.search);
  var requestedPanel = params.get('sbpanel');
  var requestedView = params.get('sbview');
  var panelId = panelIds.indexOf(requestedPanel) !== -1 ? requestedPanel : panelIds[0];
  var config = BUILD_PANEL_PAGES[panelId];
  if (!config) return;

  // Export-only pages (h91, pl2...): "Print". Others: "Build" with "Print" beneath
  // (their panels export too). Phones show only "Build": exporting is unlikely
  // there, so export-only pages get no button on phones.
  var exportOnly = panelIds.length === 1 && panelIds[0] === 'export';
  var isPhone = isMobile.any() && Math.min(screen.width, screen.height) < 600;
  if (exportOnly && isPhone) return;
  var labelHTML = exportOnly ? 'Print'
    : isPhone ? 'Build'
      : '<span class="build-mode-line1">Build</span><span class="build-mode-line2">Print</span>';

  if (!document.getElementById('build-mode-btn-styles')) {
    var style = document.createElement('style');
    style.id = 'build-mode-btn-styles';
    // The label sits inside an <i class="fa ages-menu-link"> so it follows the
    // menu icons' sizing (alwb.js sets their font size); it is drawn at about
    // half that size. !important keeps the colors after Day/Night mode, which
    // sets an inline background on everything in the menu.
    style.textContent =
      '.agesMenu a.buildMode { text-decoration: none; }' +
      '.agesMenu i.fa.build-mode-icon { font-family: Arial, Helvetica, sans-serif; font-style: normal; }' +
      '.agesMenu span.build-mode-label {' +
      '  display: inline-block; font-size: max(0.55em, 13px); font-weight: bold; line-height: 1; letter-spacing: 0.02em;' +
      '  padding: 0.45em 0.6em; border: 0.12em solid #ffffff; border-radius: 0.3em;' +
      '  color: #ffffff !important; background: #a91827 !important; vertical-align: middle;' +
      '}' +
      '.agesMenu a.buildMode:hover span.build-mode-label { background: #c42a3a !important; }' +
      // Two lines (Build / Print) in the height of the one-line button
      '.agesMenu span.build-mode-label.two-lines { font-size: max(0.4em, 10px); padding: 0.3em 0.6em; text-align: center; }' +
      '.agesMenu span.build-mode-label.two-lines span { display: block; line-height: 1.15; }';
    document.head.appendChild(style);
  }

  var link = document.createElement('a');
  link.href = '#';
  link.className = 'buildMode';
  link.title = exportOnly ? 'Print as PDF or download for Word'
    : 'Customize this service, then print it or download it for Word';
  link.innerHTML = '<i class="fa ages-menu-link build-mode-icon"><span class="build-mode-label' +
    (labelHTML.indexOf('<span') === 0 ? ' two-lines' : '') + '">' + labelHTML + '</span></i>';
  link.addEventListener('click', function (event) {
    event.preventDefault();
    closeBuildModeNotice(true);
    var panel = document.getElementById('sb-build-panel');
    if (panel && panel.style.display !== 'none') {
      returnToService();
    } else {
      openBuildPanel(config);
    }
  });

  // Same size as the menu's first icon (the ☰ menu button), like the G / B / E
  // buttons: on phones alwb.js shrinks the menu icons, but not the up arrow
  var firstIcon = menuBar.querySelector('a > i.fa');
  if (firstIcon && firstIcon.style.fontSize) link.firstChild.style.fontSize = firstIcon.style.fontSize;

  // Just to the left of the Scroll to Top (up arrow) button
  var topLink = menuBar.querySelector('a.topMode');
  menuBar.insertBefore(link, topLink);

  if (!requestedPanel) {
    showBuildModeNotice(link, exportOnly ? 'print' : 'build', exportOnly
      ? 'New: <b>Print</b> lets you print this page as a PDF or download it for Word.'
      : isPhone
        ? 'New: <b>Build</b> lets you customize this service for your parish.'
        : 'New: <b>Build</b> lets you customize this service for your parish, then print it as a PDF or download it for Word.');
  }

  if (requestedPanel) {
    // Clean address, so a later reload or a shared link shows the plain service
    params.delete('sbpanel');
    params.delete('sbview');
    var query = params.toString();
    window.history.replaceState(null, '', window.location.pathname + (query ? '?' + query : '') + window.location.hash);

    // After the other start-up code (e.g. splitTable) has run
    setTimeout(function () {
      if (requestedView === 'gr') hideAllRight();
      else if (requestedView === 'en') hideAllLeft();
      if (requestedPanel === panelId) openBuildPanel(config);
    }, 0);
  }
}

$(document).ready(insertBuildModeButton);


function insertVespersTOB() {
  // --- Constants ---
  const VALID_ENDINGS = ['.ve', '.ve1', '.ve2', '.ve3', '.ve4', '.ve5', '.ve6', '.ve7', '.ve8', '.ve9', '.pl1', '.pl5'];
  const TARGET_TABLE_ID = "biTable";
  const NEW_DIV_ID = "LoB";
  const pageTitle = document.title;

  // 1. Initial Validation
  if (!VALID_ENDINGS.some(ending => pageTitle.endsWith(ending))) {
    return false;
  }

  console.log(`Document is a Vespers. Running content insertion script.`);

  // ----------------------------------------------
  // --- Core Utility Functions (Encapsulated) ---
  // ----------------------------------------------

  /**
   * Extracts the service date (month/day) from the <title> tag content and 
   * infers the year by comparing it to the file generation date.
   */
  function getServiceDate() {
    const titleElement = document.querySelector('title');

    if (!titleElement) {
      console.error("Could not find the <title> element in the document.");
      return null;
    }

    // 1. Extract the File Generation Date/Time from data-timestamp
    const timestamp = titleElement.getAttribute('data-timestamp');
    if (!timestamp) { return null; }

    const parts = timestamp.split('.');
    if (parts.length < 3) { return null; }

    const fileGenerationDate = new Date(
      parseInt(parts[0], 10),
      parseInt(parts[1], 10) - 1,
      parseInt(parts[2], 10),
      12, 0, 0
    );
    const fileGenerationYear = fileGenerationDate.getFullYear();

    // 2. Extract the Month and Day from title tag content (e.g., 'se.m08.d05.ve')
    const filenameContent = titleElement.textContent;
    const dateMatch = filenameContent ? filenameContent.match(/m(\d{2})\.d(\d{2})/) : null;

    if (!dateMatch || dateMatch.length < 3) {
      console.error(`Could not parse month/day from title content: ${filenameContent}`);
      return null;
    }

    const serviceMonthIndex = parseInt(dateMatch[1], 10) - 1;
    const serviceDay = parseInt(dateMatch[2], 10);

    // 3. Infer the Service Year
    let serviceYear = fileGenerationYear;
    let initialServiceDate = new Date(serviceYear, serviceMonthIndex, serviceDay, 12, 0, 0);

    // If the service date has already passed in the file generation year, assume next year.
    if (initialServiceDate < fileGenerationDate) {
      serviceYear += 1;
      console.log(`Service date before generation date. Inferring year ${serviceYear}.`);
    } else {
      console.log(`Service year inferred as ${serviceYear}.`);
    }

    // 4. Create the final and accurate Date object
    const finalServiceDate = new Date(serviceYear, serviceMonthIndex, serviceDay, 12, 0, 0);
    console.log(`Final Service Liturgical Date: ${finalServiceDate.toDateString()}`);
    return finalServiceDate;
  }

  /**
   * Checks the liturgical date against special requirements for conditional links.
   * @returns {Object} An object containing the active link(s) keyed by their bookmark number.
   */
  function isSpecialDay() {
    const liturgicalDate = getServiceDate();
    if (!liturgicalDate) { return {}; }

    const month = liturgicalDate.getMonth();
    const day = liturgicalDate.getDate();
    const dayOfWeek = liturgicalDate.getDay();

    const specialLinks = {};
    const isNotSunday = (dayOfWeek !== 0);
    const isSaturday = (dayOfWeek === 6);

    // 1. Pre-festal Canon (Bkmrk06: Jan 2-5 OR Dec 20-24, NOT Sunday)
    const isPreCanonJan = (month === 0) && (day >= 2 && day <= 5) && isNotSunday;
    const isPreCanonDec = (month === 11) && (day >= 20 && day <= 24) && isNotSunday;
    if (isPreCanonJan || isPreCanonDec) { specialLinks['Bkmrk06'] = 'Pre-festal Canon'; }

    // 2. Akathist (Bkmrk07: Mar 25 OR Mar 26, AND is a Saturday)
    const isMarch = (month === 2);
    const isDate25or26 = (day === 25 || day === 26);
    const isAkathistDay = isMarch && isDate25or26 && isSaturday;
    if (isAkathistDay) { specialLinks['Bkmrk07'] = 'Akathist'; }

    // 3. Paraklesis (Bkmrk08: Aug 2-5, NOT Sunday)
    const isParaklesisDay = (month === 7) && (day >= 2 && day <= 5) && isNotSunday;
    if (isParaklesisDay) { specialLinks['Bkmrk08'] = 'Paraklesis'; }

    return specialLinks;
  }

  /**
   * Generates the HTML string for the conditional links, ensuring they are ordered 6, 7, 8.
   * Since only one link will ever be active, this guarantees Bkmrk06 is checked before Bkmrk07, etc.
   * @returns {string} The HTML string for the optional links.
   */
  function getOptionalLinksHTML() {
    const activeLinks = isSpecialDay();
    let optionalLinks = '';

    const linkMap = {
      'Bkmrk06': `<p class="bookmarklink"><a href="#" onclick="scrollToBkmrk06(); return false;">Pre-festal Canon</a></p>`,
      'Bkmrk07': `<p class="bookmarklink"><a href="#" onclick="scrollToBkmrk07(); return false;">Akathist</a></p>`,
      'Bkmrk08': `<p class="bookmarklink"><a href="#" onclick="scrollToBkmrk08(); return false;">Paraklesis</a></p>`,
    };

    // Explicitly iterate through the desired order: Bkmrk06, Bkmrk07, Bkmrk08
    const orderedKeys = ['Bkmrk06', 'Bkmrk07', 'Bkmrk08'];

    orderedKeys.forEach(key => {
      // If the date condition was met for this bookmark number
      if (activeLinks.hasOwnProperty(key)) {
        optionalLinks += linkMap[key];
      }
    });

    return optionalLinks;
  }

  // ----------------------------------------------
  // --- Insertion Logic ---
  // ----------------------------------------------

  const bkmrk09HTML = `<p class="bookmarklink"><a href="#" onclick="scrollToBkmrk09(); return false;">Trisagion - Apolytikia</a></p>`;

  // Base links (Bkmrk 01 through 05)
  const baseLinksHTML = `
    <p class="lobTitle">Quick Links</p>
    <p class="bookmarklink"><a href="#" onclick="scrollToBkmrk01(); return false;">Lord, I have cried</a></p>
    <p class="bookmarklink"><a href="#" onclick="scrollToBkmrk02(); return false;">Entrance | Gladsome Light</a></p>
    <p class="bookmarklink"><a href="#" onclick="scrollToBkmrk03(); return false;">Prokeimenon | Readings</a></p>
    <p class="bookmarklink"><a href="#" onclick="scrollToBkmrk04(); return false;">Litanies</a></p>
    <p class="bookmarklink"><a href="#" onclick="scrollToBkmrk05(); return false;">Aposticha</a></p>
  `;

  function addDivBeforeTable() {
    const table = document.getElementById(TARGET_TABLE_ID);

    if (!table) {
      console.warn(`Target table with ID '${TARGET_TABLE_ID}' not found. Aborting content insertion.`);
      return false;
    }

    const newDiv = document.createElement("div");
    newDiv.id = NEW_DIV_ID;

    const optionalLinks = getOptionalLinksHTML();

    // Construct the final HTML: Bkmrk01-05 + Conditional Links (6, 7, 8 in order) + Bkmrk09
    newDiv.innerHTML = baseLinksHTML + optionalLinks + bkmrk09HTML;

    const parent = table.parentNode;
    parent.insertBefore(newDiv, table);

    return true;
  }

  // Execute the content insertion
  const insertionSuccess = addDivBeforeTable();
  return insertionSuccess;
}

function insertLiturgyTOB() {

  const pageTitle = document.title;
  const validEndings = ['.li', '.li1', '.li4', '.li6', '.li9'];

  //Service is a liturgy
  //if (pageTitle.endsWith('.li')) {
  if (validEndings.some(ending => pageTitle.endsWith(ending))) {
    console.log(`Document is a Divine Liturgy. Running content insertion script.`);

    // --- Content Insertion Script ---
    // Function to create and insert the div before the table
    function addDivBeforeTable() {
      // Step 1: Get a reference to the table using its ID
      const table = document.getElementById("biTable");

      // Step 2: Create the new div element
      const newDiv = document.createElement("div");

      // Step 3: Add the new ID to the div
      newDiv.id = "LoB";

      // Step 4: Add the new class to the div
      //newDiv.classList.add("bookmarkDivStyle");

      // Step 5: Add content to the new div using innerHTML with a template literal
      // const currentPath used when href is a link to one bookmark and not the onclick
      // const currentPath = document.location.origin + document.location.pathname;

      newDiv.innerHTML = `<p class="lobTitle">Quick Links</p>
<p class="bookmarklink"><a href="#" onclick="scrollToBkmrk03(); return false;">Small Entrance</a></p>
<p class="bookmarklink"><a href="#" onclick="scrollToBkmrk04(); return false;">Epistle Reading</a></p>
<p class="bookmarklink"><a href="#" onclick="scrollToBkmrk05(); return false;">Gospel Reading</a></p>
<p class="bookmarklink"><a href="#" onclick="scrollToBkmrk06(); return false;">Great Entrance</a></p>
<p class="bookmarklink"><a href="#" onclick="scrollToBkmrk07(); return false;">The Creed</a></p>
<p class="bookmarklink"><a href="#" onclick="scrollToBkmrk08(); return false;">Lord's Prayer</a></p>
<p class="bookmarklink"><a href="#" onclick="scrollToBkmrk09(); return false;">Memorial Service (as allowed and needed)</a></p>
`;
      // Step 6: Get the parent element of the table and insert the new div
      const parent = table.parentNode;
      parent.insertBefore(newDiv, table);
    }

    // Call the function to run the code
    addDivBeforeTable();

    //convertClassToId();
    return; //stop b/c li is finished processing
  }//end if
}

function insertVesperalLiturgyTOB() {

  const pageTitle = document.title;
  const validEndings = ['.vl', '.vl2'];

  //Service is a vesperal liturgy
  //if (pageTitle.endsWith('.li')) {
  if (validEndings.some(ending => pageTitle.endsWith(ending))) {
    console.log(`Document is a Vesperal Liturgy. Running content insertion script.`);

    // --- Content Insertion Script ---
    // Function to create and insert the div before the table
    function addDivBeforeTable() {
      // Step 1: Get a reference to the table using its ID
      const table = document.getElementById("biTable");

      // Step 2: Create the new div element
      const newDiv = document.createElement("div");

      // Step 3: Add the new ID to the div
      newDiv.id = "LoB";

      // Step 4: Add the new class to the div
      //newDiv.classList.add("bookmarkDivStyle");

      // Step 5: Add content to the new div using innerHTML with a template literal
      // const currentPath used when href is a link to one bookmark and not the onclick
      // const currentPath = document.location.origin + document.location.pathname;

      newDiv.innerHTML = `<p class="lobTitle">Quick Links</p>
<p class="bookmarklink"><a href="#" onclick="scrollToBkmrk01(); return false;">Lord, I have cried</a></p>
<p class="bookmarklink"><a href="#" onclick="scrollToBkmrk02(); return false;">Entrance | Gladsome Light</a></p>
<p class="bookmarklink"><a href="#" onclick="scrollToBkmrk03(); return false;">Readings</a></p>
<p class="bookmarklink"><a href="#" onclick="scrollToBkmrk04(); return false;">Epistle Reading</a></p>
<p class="bookmarklink"><a href="#" onclick="scrollToBkmrk05(); return false;">Gospel Reading</a></p>
<p class="bookmarklink"><a href="#" onclick="scrollToBkmrk06(); return false;">Great Entrance</a></p>
<p class="bookmarklink"><a href="#" onclick="scrollToBkmrk07(); return false;">The Creed</a></p>
<p class="bookmarklink"><a href="#" onclick="scrollToBkmrk08(); return false;">Lord's Prayer</a></p>
`;
      // Step 6: Get the parent element of the table and insert the new div
      const parent = table.parentNode;
      parent.insertBefore(newDiv, table);
    }

    // Call the function to run the code
    addDivBeforeTable();

    //convertClassToId();
    return; //stop b/c li is finished processing
  }//end if
}

/**
 * Vesperal Liturgy (vl, vl2): no Memorial Service. The service includes it, so it
 * is removed when the page loads with the Service Builder's memorial_service_off
 * swap (js/sb/sb-swap-mapping.js, source: the Liturgy page h/b/sb/lit), as
 * swapMemorialServiceOff() does in the panels. It is then neither shown nor
 * exported, and the Build panel does not offer it.
 */
async function removeVesperalLiturgyMemorialService() {
  var serviceCode = getServiceCode();
  if (serviceCode !== 'vl' && serviceCode !== 'vl2') return;
  if (!document.querySelector('.brc_li_memorial_service')) return;

  try {
    // From the goa site on this page's host (see serviceBuilderSourceUrl)
    var response = await fetch(serviceBuilderSourceUrl('h/b/sb/lit/gr-en/index.html'));
    if (!response.ok) throw new Error('HTTP error! status: ' + response.status);
    var fetchedHTMLContentLit = await response.text();
    var swapMapping = await loadSwapMapping();
    executeContentSwap(swapMapping['memorial_service_off'], fetchedHTMLContentLit);
  } catch (error) {
    console.error('Could not remove the Memorial Service:', error);
  }
}

function insertMatinsTOB() {

  const pageTitle = document.title;
  const validEndings = ['.ma', '.ma2', '.ma3', '.ma4', '.ma5', '.ma6', '.ma9'];

  //Service is a matins
  if (validEndings.some(ending => pageTitle.endsWith(ending))) {
    console.log("Document is a Matins. Running insertMatinsTOB script.");

    // --- Content Insertion Script ---
    // Function to create and insert the div before the table
    function addDivBeforeTable() {
      // Step 1: Get a reference to the table using its ID
      const table = document.getElementById("biTable");

      // Step 2: Create the new div element
      const newDiv = document.createElement("div");

      // Step 3: Add the new ID to the div
      newDiv.id = "LoB";

      // Step 4: Add the new class to the div
      //newDiv.classList.add("bookmarkDivStyle");

      // Step 5: Add content to the new div using innerHTML with a template literal
      // const currentPath used when href is a link to one bookmark and not the onclick
      // const currentPath = document.location.origin + document.location.pathname;

      newDiv.innerHTML = `<p class="lobTitle">Quick Links</p>
<p class="bookmarklink"><a href="#" onclick="scrollToBkmrk01(); return false;">Six Psalms</a></p>
<p class="bookmarklink"><a href="#" onclick="scrollToBkmrk02(); return false;">God is the Lord / Alleluia</a></p>
<p class="bookmarklink"><a href="#" onclick="scrollToBkmrk03(); return false;">Kathismata</a></p>
<p class="bookmarklink"><a href="#" onclick="scrollToBkmrk04(); return false;">Evlogetaria (Saturdays / Sundays)</a></p>
<p class="bookmarklink"><a href="#" onclick="scrollToBkmrk05(); return false;">Antiphons (Sundays / Feastdays)</a></p>
<p class="bookmarklink"><a href="#" onclick="scrollToBkmrk06(); return false;">Synaxarion</a></p>
<p class="bookmarklink"><a href="#" onclick="scrollToBkmrk07(); return false;">Katavasias / Heirmos</a></p>
<p class="bookmarklink"><a href="#" onclick="scrollToBkmrk08(); return false;">Gospel (Sundays / Feastdays) - Psalm 50</a></p>
<p class="bookmarklink"><a href="#" onclick="scrollToBkmrk09(); return false;">Magnificat / Ode ix</a></p>
<p class="bookmarklink"><a href="#" onclick="scrollToBkmrk10(); return false;">Exaposteilaria</a></p>
<p class="bookmarklink"><a href="#" onclick="scrollToBkmrk11(); return false;">Lauds</a></p>
<p class="bookmarklink"><a href="#" onclick="scrollToBkmrk12(); return false;">Doxology</a></p>
`;
      // Step 6: Get the parent element of the table and insert the new div
      const parent = table.parentNode;
      parent.insertBefore(newDiv, table);
    }

    // Call the function to run the code
    addDivBeforeTable();

  }//end if
}

function convertClassToId() {
  //add R to bkmrk in rightCell
  appendLetterRtoRightBkmrkStyles();

  // Get all elements with a class attribute that starts with "bkmrk"
  // AND that do NOT already have an 'id' attribute defined.
  const bookmarks = document.querySelectorAll('[class^="bkmrk"]:not([id])');

  // Loop through the NodeList of elements
  bookmarks.forEach(bookmark => {
    // Convert the DOMTokenList (classList) to an array and find the
    // specific class that starts with "bkmrk".
    const oldClassName = Array.from(bookmark.classList).find(cls =>
      cls.startsWith('bkmrk')
    );

    // Only proceed if a matching class was found
    if (oldClassName) {
      // Replace the specific class (e.g., "bkmrk01") with the generic class "bkmrk".
      bookmark.classList.replace(oldClassName, 'bkmrk');

      // Set the id of the element to the unique class name.
      bookmark.id = oldClassName;
    }
  });
}

function appendLetterRtoRightBkmrkStyles() {
  //This function is called in convertClassToId
  // Selects all elements with the class 'rightCell'
  const rightCells = document.querySelectorAll('.rightCell');

  // 1. Iterate over each element identified as a 'rightCell'
  rightCells.forEach(cell => {
    // 2. Select all elements *within* this 'rightCell'
    const allElements = cell.querySelectorAll('*');

    // 3. Iterate over all inner elements
    allElements.forEach(element => {
      // Get the current list of classes
      const classList = element.classList;

      // To safely use replace without skipping classes, 
      // we first convert the classList (DOMTokenList) to a standard Array.
      const classesArray = Array.from(classList);

      // Iterate over the classes in the array
      classesArray.forEach(className => {

        // Check if the class name STARTS WITH 'bkmrk'
        if (className.startsWith('bkmrk')) {
          // Define the new class name by appending 'R'
          const newClassName = className + 'R';

          // Use the replace() method to atomically swap the old class for the new one
          // e.g., 'bkmrk-icon' is replaced by 'bkmrk-iconR'
          classList.replace(className, newClassName);
        }
      });
    });
  });
}

function scrollToBkmrk01() {
  const firstElement = document.getElementById('bkmrk01');
  if (firstElement) {
    firstElement.scrollIntoView({ behavior: 'smooth' });
  }

  setTimeout(() => {
    const secondElement = document.getElementById('bkmrk01R');
    if (secondElement) {
      secondElement.scrollIntoView({ behavior: 'smooth' });
    }
  }, 10);
}

function scrollToBkmrk02() {
  const firstElement = document.getElementById('bkmrk02');
  if (firstElement) {
    firstElement.scrollIntoView({ behavior: 'smooth' });
  }

  setTimeout(() => {
    const secondElement = document.getElementById('bkmrk02R');
    if (secondElement) {
      secondElement.scrollIntoView({ behavior: 'smooth' });
    }
  }, 10);
}

function scrollToBkmrk03() {
  const firstElement = document.getElementById('bkmrk03');
  if (firstElement) {
    firstElement.scrollIntoView({ behavior: 'smooth' });
  }

  setTimeout(() => {
    const secondElement = document.getElementById('bkmrk03R');
    if (secondElement) {
      secondElement.scrollIntoView({ behavior: 'smooth' });
    }
  }, 10);
}

function scrollToBkmrk04() {
  const firstElement = document.getElementById('bkmrk04');
  if (firstElement) {
    firstElement.scrollIntoView({ behavior: 'smooth' });
  }

  setTimeout(() => {
    const secondElement = document.getElementById('bkmrk04R');
    if (secondElement) {
      secondElement.scrollIntoView({ behavior: 'smooth' });
    }
  }, 10);
}

function scrollToBkmrk05() {
  const firstElement = document.getElementById('bkmrk05');
  if (firstElement) {
    firstElement.scrollIntoView({ behavior: 'smooth' });
  }

  setTimeout(() => {
    const secondElement = document.getElementById('bkmrk05R');
    if (secondElement) {
      secondElement.scrollIntoView({ behavior: 'smooth' });
    }
  }, 10);
}

function scrollToBkmrk06() {
  const firstElement = document.getElementById('bkmrk06');
  if (firstElement) {
    firstElement.scrollIntoView({ behavior: 'smooth' });
  }

  setTimeout(() => {
    const secondElement = document.getElementById('bkmrk06R');
    if (secondElement) {
      secondElement.scrollIntoView({ behavior: 'smooth' });
    }
  }, 10);
}

function scrollToBkmrk07() {
  const firstElement = document.getElementById('bkmrk07');
  if (firstElement) {
    firstElement.scrollIntoView({ behavior: 'smooth' });
  }

  setTimeout(() => {
    const secondElement = document.getElementById('bkmrk07R');
    if (secondElement) {
      secondElement.scrollIntoView({ behavior: 'smooth' });
    }
  }, 10);
}

function scrollToBkmrk08() {
  const firstElement = document.getElementById('bkmrk08');
  if (firstElement) {
    firstElement.scrollIntoView({ behavior: 'smooth' });
  }

  setTimeout(() => {
    const secondElement = document.getElementById('bkmrk08R');
    if (secondElement) {
      secondElement.scrollIntoView({ behavior: 'smooth' });
    }
  }, 10);
}

function scrollToBkmrk09() {
  const firstElement = document.getElementById('bkmrk09');
  if (firstElement) {
    firstElement.scrollIntoView({ behavior: 'smooth' });
  }

  setTimeout(() => {
    const secondElement = document.getElementById('bkmrk09R');
    if (secondElement) {
      secondElement.scrollIntoView({ behavior: 'smooth' });
    }
  }, 10);
}

function scrollToBkmrk10() {
  const firstElement = document.getElementById('bkmrk10');
  if (firstElement) {
    firstElement.scrollIntoView({ behavior: 'smooth' });
  }

  setTimeout(() => {
    const secondElement = document.getElementById('bkmrk10R');
    if (secondElement) {
      secondElement.scrollIntoView({ behavior: 'smooth' });
    }
  }, 10);
}

function scrollToBkmrk11() {
  const firstElement = document.getElementById('bkmrk11');
  if (firstElement) {
    firstElement.scrollIntoView({ behavior: 'smooth' });
  }

  setTimeout(() => {
    const secondElement = document.getElementById('bkmrk11R');
    if (secondElement) {
      secondElement.scrollIntoView({ behavior: 'smooth' });
    }
  }, 10);
}

function scrollToBkmrk12() {
  const firstElement = document.getElementById('bkmrk12');
  if (firstElement) {
    firstElement.scrollIntoView({ behavior: 'smooth' });
  }

  setTimeout(() => {
    const secondElement = document.getElementById('bkmrk12R');
    if (secondElement) {
      secondElement.scrollIntoView({ behavior: 'smooth' });
    }
  }, 10);
}

function scrollToBkmrk13() {
  const firstElement = document.getElementById('bkmrk13');
  if (firstElement) {
    firstElement.scrollIntoView({ behavior: 'smooth' });
  }

  setTimeout(() => {
    const secondElement = document.getElementById('bkmrk13R');
    if (secondElement) {
      secondElement.scrollIntoView({ behavior: 'smooth' });
    }
  }, 10);
}

function scrollToBkmrk14() {
  const firstElement = document.getElementById('bkmrk14');
  if (firstElement) {
    firstElement.scrollIntoView({ behavior: 'smooth' });
  }

  setTimeout(() => {
    const secondElement = document.getElementById('bkmrk14R');
    if (secondElement) {
      secondElement.scrollIntoView({ behavior: 'smooth' });
    }
  }, 10);
}

function scrollToBkmrk15() {
  const firstElement = document.getElementById('bkmrk15');
  if (firstElement) {
    firstElement.scrollIntoView({ behavior: 'smooth' });
  }

  setTimeout(() => {
    const secondElement = document.getElementById('bkmrk15R');
    if (secondElement) {
      secondElement.scrollIntoView({ behavior: 'smooth' });
    }
  }, 10);
}

function scrollToBkmrk16() {
  const firstElement = document.getElementById('bkmrk16');
  if (firstElement) {
    firstElement.scrollIntoView({ behavior: 'smooth' });
  }

  setTimeout(() => {
    const secondElement = document.getElementById('bkmrk16R');
    if (secondElement) {
      secondElement.scrollIntoView({ behavior: 'smooth' });
    }
  }, 10);
}

function scrollToBkmrk17() {
  const firstElement = document.getElementById('bkmrk17');
  if (firstElement) {
    firstElement.scrollIntoView({ behavior: 'smooth' });
  }

  setTimeout(() => {
    const secondElement = document.getElementById('bkmrk17R');
    if (secondElement) {
      secondElement.scrollIntoView({ behavior: 'smooth' });
    }
  }, 10);
}

function scrollToBkmrk18() {
  const firstElement = document.getElementById('bkmrk18');
  if (firstElement) {
    firstElement.scrollIntoView({ behavior: 'smooth' });
  }

  setTimeout(() => {
    const secondElement = document.getElementById('bkmrk18R');
    if (secondElement) {
      secondElement.scrollIntoView({ behavior: 'smooth' });
    }
  }, 10);
}

function scrollToBkmrk19() {
  const firstElement = document.getElementById('bkmrk19');
  if (firstElement) {
    firstElement.scrollIntoView({ behavior: 'smooth' });
  }

  setTimeout(() => {
    const secondElement = document.getElementById('bkmrk19R');
    if (secondElement) {
      secondElement.scrollIntoView({ behavior: 'smooth' });
    }
  }, 10);
}

function scrollToBkmrk20() {
  const firstElement = document.getElementById('bkmrk20');
  if (firstElement) {
    firstElement.scrollIntoView({ behavior: 'smooth' });
  }

  setTimeout(() => {
    const secondElement = document.getElementById('bkmrk20R');
    if (secondElement) {
      secondElement.scrollIntoView({ behavior: 'smooth' });
    }
  }, 10);
}

function hideGreekInEnglishOnlyService() {
  // Search the document for the element with the ID "bkmark02".
  const bookmarkElement = document.getElementById("bkmrk02");

  // Check if the element was NOT found (i.e., bookmarkElement is null).
  if (!bookmarkElement) {
    console.log("✅ Bookmark 'bkmrk02' was NOT found. Proceeding to hide leftCell.");

    // Finds all <td> elements with the class "leftCell" in the main document.
    const leftCells = document.querySelectorAll('td.leftCell');

    // Loops through the found elements and sets their display style to 'none'.
    leftCells.forEach(cell => {
      cell.style.display = 'none';
    });

    console.log("All 'leftCell' elements are now display: none.");

  } else {
    // This runs if the bookmark *was* found.
    console.warn("❌ Bookmark 'bkmrk02' WAS found. No 'leftCell' elements will be hidden.");
  }
}

function hideEnglishInGreekOnlyService() {
  // Search the document for the element with the ID "bkmark02R".
  const bookmarkElement = document.getElementById("bkmrk02R");

  // Check if the element was NOT found (i.e., bookmarkElement is null).
  if (!bookmarkElement) {
    console.log("✅ Bookmark 'bkmrk02R' was NOT found. Proceeding to hide rightCell.");

    // Finds all <td> elements with the class "rightCell" in the main document.
    const rightCells = document.querySelectorAll('td.rightCell');

    // Loops through the found elements and sets their display style to 'none'.
    rightCells.forEach(cell => {
      cell.style.display = 'none';
    });

    console.log("All 'rightCell' elements are now display: none.");

  } else {
    // This runs if the bookmark *was* found.
    console.warn("❌ Bookmark 'bkmrk02' WAS found. No 'rightCell' elements will be hidden.");
  }
}

// ====================================================================
// PARISH MENU CORE JAVASCRIPT FUNCTIONS
// This file contains all dynamic behavior for the Parish-specific view.
// ====================================================================

// NOTE: This script assumes jQuery is loaded BEFORE this file.

// Global state variable to track the currently selected language view
let activeLanguageView = 'both';

// ----------------------------------------------------
// 1. UTILITY FUNCTIONS (Hiding, Font Sizing, etc.)
// ----------------------------------------------------

function hideClassesForParish() {
  const classesToHide = ["agesMenu", "dayMode", "nightMode", "versionMode", "clockbox", "fa-bars", "media-group", "source", "source0", "source1", "nav-flex-row", "noprintdesig", "servicesourcestitle", "servicesources", "servicesourcessection"];

  classesToHide.forEach(className => {
    const elements = document.getElementsByClassName(className);
    Array.from(elements).forEach(element => {
      element.style.display = "none";
    });
  });
  console.log("Classes hidden by hideClassesForParish.");
}

function hideParishSpaceAsteriskAndBrackets() {
  const body = document.body;
  const regex = new RegExp('\\ \\*|[\\[\\]]', 'g');
  body.innerHTML = body.innerHTML.replace(regex, '');
}

/**
 * Multiplies the current font size of the main content area 
 * by a given factor (e.g., 1.2 for larger, 0.8 for smaller).
 */
function setParishFont(factor) {
  const target = $('body');
  let currentSize = parseFloat(target.css('font-size'));
  let newSize = currentSize * factor;

  // Set limits
  const MIN_SIZE = 10;
  const MAX_SIZE = 32;

  if (newSize < MIN_SIZE) {
    newSize = MIN_SIZE;
  } else if (newSize > MAX_SIZE) {
    newSize = MAX_SIZE;
  }

  target.css('font-size', newSize + 'px');
  console.log(`Font size changed to: ${newSize}px`);
}

/**
 * Toggles the visibility of the Greek/English cells within a single row.
 * This is used for the tap-to-swap feature when only one language is displayed.
 * @param {HTMLElement} rowElement - The table row (<tr>) that was clicked.
 */
function swapParishLang(rowElement) {
  const $row = $(rowElement);
  const $greekCell = $row.find("td:even");
  const $englishCell = $row.find("td:odd");

  if ($greekCell.css('display') !== 'none') {
    // Greek is visible, so hide Greek and show English
    $greekCell.css('display', 'none');
    $englishCell.css('display', '');
  } else if ($englishCell.css('display') !== 'none') {
    // English is visible, so hide English and show Greek
    $englishCell.css('display', 'none');
    $greekCell.css('display', '');
  }
}

// Prevents the row click event (swapParishLang) from firing when clicking media icons/links.
function stopParishSwap(element) {
  $(element).closest('tr').removeAttr("onclick");
}

// Re-enables the row click event after the mouse leaves the media icon/link area.
function resumeParishSwap(element) {
  $(element).closest('tr').attr("onclick", "swapParishLang(this)");
}


// NOTE: These are the core column hiding utilities.
function hideParishAllLeft() {
  // Logic to hide the LEFT (Greek) column, leaving only the RIGHT (English) column visible.

  // 1. Reset all
  $("td").css("display", "");
  $("div.media-group-empty").css("display", "");
  $("div.media-group-empty").addClass("m-g-e");

  // 2. Attach swap handlers for single-language mode
  $("tr:has(p.alttext,p.chant,p.heirmos,p.hymn,p.hymnlinefirst,p.hymnlinemiddle,p.hymnlinelast,p.prayer,p.prayerzero,p.verse,p.versecenter,p.inaudible,p.dialog,p.dialogzero,p.reading,p.readingzero,p.readingcenter,p.readingcenterzero,p.rubric,.media-group,.dialogafteractor,p.iambiccanon1,p.iambiccanon234,p.iambiccanon5)").attr("onclick", "swapParishLang(this)");
  $(".media-icon,i,li").attr("onmousedown", "stopParishSwap(this)");
  $(".media-icon,i,li").attr("onmouseout", "resumeParishSwap(this)");

  // 3. Hide the Greek columns
  //$("td:even").css("background-color", "#FFF7E6");
  serviceLanguageCells('left').css("display", "none");
  showCoverAndCreditsLanguage('en');
  $("td").css("border", "0");

  console.log("Hiding all left columns (English only view, tap-to-swap enabled).");
}

function hideParishAllRight() {
  // Logic to hide the RIGHT (English) column, leaving only the LEFT (Greek) column visible.

  // 1. Reset all
  $("td").css("display", "");
  $("div.media-group-empty").css("display", "");
  $("div.media-group-empty").addClass("m-g-e");

  // 2. Attach swap handlers for single-language mode
  $("tr:has(p.alttext,p.chant,p.heirmos,p.hymn,p.hymnlinefirst,p.hymnlinemiddle,p.hymnlinelast,p.prayer,p.prayerzero,p.verse,p.versecenter,p.inaudible,p.dialog,p.dialogzero,p.reading,p.readingzero,p.readingcenter,p.readingcenterzero,p.rubric,.media-group,.dialogafteractor,p.iambiccanon1,p.iambiccanon234,p.iambiccanon5)").attr("onclick", "swapParishLang(this)");
  $(".media-icon,i,li").attr("onmousedown", "stopParishSwap(this)");
  $(".media-icon,i,li").attr("onmouseout", "resumeParishSwap(this)");

  // 3. Hide the English columns
  //$("td:even").css("background-color", "#FFF7E6");
  serviceLanguageCells('right').css("display", "none");
  showCoverAndCreditsLanguage('gr');
  $("td").css("border", "0");

  console.log("Hiding all right columns (Greek only view, tap-to-swap enabled).");
}

/**
 * Executes the function to reset the column display to show both.
 * This also removes swap handlers.
 */
function showParishBothColumns() {
  // 1. Reset all display properties
  $("td").css("display", ""); // Show both columns
  showCoverAndCreditsLanguage('both');
  //$("td").css("background-color", "#FFF7E6"); // Reapply colors as per your original code
  $("div.media-group-empty").css("display", "");

  // 2. Remove swap handlers for bilingual mode
  $("tr").removeAttr("onclick");
  $(".media-icon,i,li").removeAttr("onmousedown").removeAttr("onmouseout");

  console.log("Both columns are now displayed (default state, tap-to-swap disabled).");
}

/**
 * Scrolls the document smoothly back to the top (0, 0 position).
 */
function scrollToTop() {
  $('html, body').animate({ scrollTop: 0 }, 600);
  console.log("Scrolled document to top.");
}


// ----------------------------------------------------
// 2. MENU CREATION AND CONTROL
// ----------------------------------------------------

/**
 * Creates the menu button element and attaches its click handler.
 */
function createParishMenuButton() {
  if (document.getElementById('menu-button')) {
    return;
  }

  let menuButton = document.createElement('button');
  menuButton.id = 'menu-button';
  // Using 'fa' class as per your specific Font Awesome version
  menuButton.innerHTML = '<i class="fa fa-bars"></i>';
  menuButton.onclick = createParishMenu;
  document.body.appendChild(menuButton);

  console.log("Created menu button.");
}

function createParishMenu() {
  let existingMenu = document.getElementById('parish-menu');

  if (existingMenu) {
    console.log("Menu already exists.");
    return;
  }

  let menuDiv = document.createElement('div');
  menuDiv.className = 'parishMenu';
  menuDiv.id = 'parish-menu';

  // --- Dynamic button state generation ---
  const isBothActive = activeLanguageView === 'both';
  const isGreekActive = activeLanguageView === 'greek';
  const isEnglishActive = activeLanguageView === 'english';

  const bothClass = isBothActive ? 'active-lang' : '';
  const greekClass = isGreekActive ? 'active-lang' : '';
  const englishClass = isEnglishActive ? 'active-lang' : '';

  const bothIcon = isBothActive ? 'fa-check-square' : 'fa-language';
  const greekIcon = isGreekActive ? 'fa-check-square' : 'fa-language';
  const englishIcon = isEnglishActive ? 'fa-check-square' : 'fa-language';

  // Menu content with font controls and language toggles
  menuDiv.innerHTML = `
      <!-- NAVIGATION CONTROLS -->
<!--  <h3>Navigation</h3> -->
      <div class="nav-controls">
          <button class="scroll-top-btn" onclick="scrollToTop(); document.getElementById('parish-menu').remove()">
              <i class="fa fa-arrow-up"></i> Go to Quick Links
          </button>
      </div>

      <hr> 

      <h2>Preferences</h2>
      <hr> <!-- Line break separating Heading from Font Controls -->

      <!-- FONT SIZE CONTROLS -->
      <h3>Text Size</h3>
      <div class="font-controls">
          <button class="enlargeFontBtn">
              <i class="fa fa-plus-circle"></i> Enlarge Text
          </button>
          <br>
          <button class="shrinkFontBtn">
              <i class="fa fa-minus-circle"></i> Shrink Text
          </button>
      </div>
      
      <hr> <!-- Line break separating Font Controls and Language View Group -->
      
      <!-- LANGUAGE CONTROLS: Now using three mutually exclusive buttons -->
      <h3>Language View</h3>
      <div class="lang-btn-group">
          
          <!-- Greek and English (Both) Button: Dynamic state applied -->
          <button id="view-both-btn" class="lang-view-btn ${bothClass}" onclick="setParishLanguageView('both')">
              <i class="fa ${bothIcon}"></i> Greek | English
          </button>
          <br>

          <!-- Greek Only Button: Dynamic state applied -->
          <button id="view-greek-only-btn" class="lang-view-btn ${greekClass}" onclick="setParishLanguageView('greek')">
              <i class="fa ${greekIcon}"></i> Greek
          </button>
          <br>

          <!-- English Only Button: Dynamic state applied -->
          <button id="view-english-only-btn" class="lang-view-btn ${englishClass}" onclick="setParishLanguageView('english')">
              <i class="fa ${englishIcon}"></i> English
          </button>
          <br>
          <h5>When you select one language, Greek or English, you can tap on any paragraph in the service, and it will switch to the other language.</h5>
      </div>

      <hr> <!-- Line break separating Language Controls and Close Button -->
      
      <!-- CLOSE BUTTON -->
      <button class="closeParishMenuBtn" onclick="document.getElementById('parish-menu').remove()">
          <i class="fa fa-times"></i> Close Menu
      </button>
    `;

  document.body.appendChild(menuDiv);
  console.log("Created .parishMenu div.");
}

/**
 * Checks if a click occurred outside the menu or the open button and closes the menu.
 */
function closeParishMenuOnOutsideClick(event) {
  const menu = document.getElementById('parish-menu');
  const button = document.getElementById('menu-button');

  if (!menu) {
    return;
  }

  const clickedOutsideMenu = !menu.contains(event.target);
  const clickedNotOnButton = !button.contains(event.target);

  if (clickedOutsideMenu && clickedNotOnButton) {
    menu.remove();
    console.log("Parish Menu closed by outside click.");
  }
}


/**
 * Sets the main language view (Greek Only, English Only, or Both).
 * This function ensures only one view button is active at a time.
 * @param {string} view - 'greek', 'english', or 'both'.
 */
function setParishLanguageView(view) {
  // 1. Reset all buttons visually to inactive
  $(".lang-view-btn").removeClass('active-lang');
  // Change active icon (check-square) back to inactive icon (language)
  $(".lang-view-btn").find('.fa').removeClass('fa-check-square').addClass('fa-language');

  let targetButton;
  let viewFunction;

  // 2. Determine the target button and the corresponding view function
  if (view === 'greek') {
    targetButton = $("#view-greek-only-btn");
    viewFunction = hideParishAllRight;
  } else if (view === 'english') {
    targetButton = $("#view-english-only-btn");
    viewFunction = hideParishAllLeft;
  } else if (view === 'both') {
    targetButton = $("#view-both-btn");
    viewFunction = showParishBothColumns;
  } else {
    console.error("Invalid language view specified:", view);
    return;
  }

  // 3. Set the target button to active state (for immediate feedback)
  targetButton.addClass('active-lang');
  // Change inactive icon (language) to active icon (check-square)
  targetButton.find('.fa').removeClass('fa-language').addClass('fa-check-square');

  // 4. Update the global state
  activeLanguageView = view;

  // 5. Apply the selected view
  viewFunction();
  console.log(`Switched to ${view} view.`);
}


// ----------------------------------------------------
// 3. INITIALIZATION AND EVENT DELEGATION
// ----------------------------------------------------

$(document).ready(function () {
  // --- Event Delegation for Dynamic Buttons (Font Control) ---
  // Delegation is attached to the document for dynamically created buttons.

  // INCREASE FONT SIZE BUTTON
  $(document).on('click', '.enlargeFontBtn', function (e) {
    e.preventDefault();
    setParishFont(1.2);
  });

  // DECREASE FONT SIZE BUTTON
  $(document).on('click', '.shrinkFontBtn', function (e) {
    e.preventDefault();
    setParishFont(0.8);
  });


  // --- Conditional Initialization ---

  const requiredReferrer = new URL('parish.html', document.baseURI).href;
  const currentReferrer = document.referrer;
  const isServicesIndex = window.location.pathname.endsWith('servicesindex.html');

  if (currentReferrer === requiredReferrer && !isServicesIndex) {
    console.log("Parish referrer matched. Initializing features.");

    // 1. Set default state to show both columns
    showParishBothColumns();

    // 2. Run initial hiding and modification functions
    hideClassesForParish();
    hideParishSpaceAsteriskAndBrackets();

    // 3. Create the menu and attach the outside click listener
    createParishMenuButton();
    $(document).on('click', closeParishMenuOnOutsideClick);

  } else {
    console.log("Parish features NOT initialized. Referrer was:", currentReferrer || "[Direct access or no referrer]");
  }
});

// ----------------------------------------------------
// END PARISH FUNCTIONS
// ----------------------------------------------------

/**
 * @function initCollapsibleRows
 * @description Initializes the behavior for a collapsible table structure using event delegation.
 * @version 1.1.0
 */
function initCollapsibleRows() {
  console.log("initiated collapsible rows");

  // --- Initial State Setup for Existing Rows ---
  hideCollapsibleSections();

  // --- Delegated Click Handler for Main Collapse Row ---
  $(document).on("click", "tr:has(.bmc_collapse)", function () {
    var $nextContent = $(this).nextUntil("tr:has(.emc_collapse)");
    $nextContent.show().css("background-color", "#FDF6E7");
    $(this).hide();
    $(this).nextAll("tr:has(.emc_collapse):first").show();
  });

  // --- Delegated Click Handler for End Collapse Row ---
  $(document).on("click", "tr:has(.emc_collapse)", function () {
    var $prevBmc = $(this).prevAll("tr:has(.bmc_collapse):first");
    $(this).prevUntil("tr:has(.bmc_collapse)").hide();
    $(this).hide();
    $prevBmc.show();

    if ($prevBmc.length) {
      var show_pos = $prevBmc.position();
      window.scrollTo(0, show_pos.top - 50);
    }
  });
}

// --- Execution ---
$(document).ready(function () {
  initCollapsibleRows();
});

/**
 * Call this function whenever new rows are injected dynamically to set up initial visibility.
 */
function hideCollapsibleSections() {
  $("tr:has(.bmc_collapse)").nextUntil("tr:has(.emc_collapse)").hide();
  $("tr:has(.emc_collapse)").hide();
}


// AUDIO PLAYER - Unified Player Logic (DIV-based)
"use strict";

console.log("AUDIO PLAYER: Script loaded.");

// --- Global State Variables ---
let playerDiv = null;
let audioElement = null;
let isDragging = false;
let dragOffsetX = 0;
let dragOffsetY = 0;
let pendingUpdate = false;
let latestClientX = 0;
let latestClientY = 0;
let initialSearchLogged = false;

// --- 0. Embedded Styles ---
const PLAYER_CSS = `
/* Styles for the Floating Audio Player */

/* 1. Main Container (Wrapper) */
.audio-player-container {
    background-color: white;
    border-radius: 0.5rem; /* rounded-lg */
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25); /* shadow-2xl */
    transition: opacity 300ms ease-in-out;
}

/* 2. Header (Drag Handle) */
.audio-player-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background-color: #2563eb; /* blue-600 */
    padding: 0.5rem; /* p-2 */
    border-top-left-radius: 0.5rem; /* rounded-t-lg */
    border-top-right-radius: 0.5rem;
    border-bottom: 1px solid #3b82f6; /* border-b border-blue-500 */
    cursor: move;
}

.header-controls-group {
    display: flex;
    align-items: center;
    gap: 0.5rem; /* space-x-2 */
}

/* 3. Header Text */
.header-drag-text {
    font-size: 0.875rem; /* text-sm */
    font-weight: 600; /* font-semibold */
    color: white; /* text-white */
    padding-left: 0.25rem; /* pl-1 */
}

/* 4. Download Button */
.header-download-btn {
    font-size: 0.75rem; /* text-xs */
    font-weight: 500; /* font-medium */
    transition: all 150ms ease-in-out;
    border-radius: 0.25rem; /* rounded */
    padding: 0.25rem 0.5rem; /* px-2 py-0.5 */
    background-color: #facc15; /* yellow-400 */
    color: #1f2937; /* gray-900 */
    text-decoration: none; /* remove default underline */
}

.header-download-btn:hover {
    background-color: #eab308; /* yellow-500 */
}

/* 5. Close Button */
.header-close-btn {
    color: white; /* text-white (or same as header text) */
    background: none;
    border: none;
    cursor: pointer;
    transition: background-color 150ms ease-in-out;
    padding: 0.125rem; /* p-0.5 */
    border-radius: 9999px; /* rounded-full */
}

/* FIX: Ensure the SVG icon inside the button has a defined size */
.header-close-btn svg {
    width: 1rem; /* 16px */
    height: 1rem; /* 16px */
    display: block;
}

.header-close-btn:hover {
    background-color: #1d4ed8; /* blue-700 */
}

.header-close-btn:focus {
    outline: 2px solid transparent;
    box-shadow: 0 0 0 2px #f87171; /* ring-2 focus:ring-red-400 */
}

/* 6. Audio Player Body */
.audio-player-body {
    padding: 0.5rem; /* p-2 */
    background-color: white;
    border-bottom-left-radius: 0.5rem; /* rounded-b-lg */
    border-bottom-right-radius: 0.5rem;
}

/* Ensure the audio element takes full width */
#main-audio-player {
    width: 100%;
}
`;

/**
 * Injects the required player styles into the document's head.
 */
function injectStyles() {
  const style = document.createElement('style');
  // Renamed ID for style element
  style.id = 'ap-player-styles';
  style.textContent = PLAYER_CSS;
  document.head.appendChild(style);
  console.log("AUDIO PLAYER: Styles injected into <head>.");
}


// --- 1. Player HTML Structure (Template for native DIV) ---
const PLAYER_HTML_TEMPLATE = (audioUrl) => `
    <div id="player-drag-handle" class="audio-player-header" 
         style="user-select: none; touch-action: none;">
        <span class="header-drag-text">Drag Player</span>
        
        <div class="header-controls-group">
            <a id="download-link" 
               href="${audioUrl}" 
               download="audio_file.mp3" 
               class="header-download-btn"
               title="Download Audio File">
                Download
            </a>
            <button id="close-button"
                    class="header-close-btn"
                    title="Close and Stop Player">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                  <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
                </svg>
            </button>
        </div>
    </div>
    <div class="audio-player-body">
        <audio id="main-audio-player" controls preload="auto" class="w-full" src="${audioUrl}">
            Your browser does not support the audio element.
        </audio>
    </div>
`;

// --- 2. Player Creation and Initialization ---
function createMiniPlayer(audioUrl) {
  if (playerDiv) return;

  // Create the main container DIV
  playerDiv = document.createElement('div');
  playerDiv.id = 'floating-audio-player';

  // Apply REQUIRED fixed position styles
  playerDiv.className = 'audio-player-container';
  playerDiv.style.width = '350px';
  playerDiv.style.height = 'min-content';

  playerDiv.style.position = 'fixed';

  // Initial State and Position (Bottom Left)
  playerDiv.style.opacity = '0';
  playerDiv.style.visibility = 'hidden';
  playerDiv.style.bottom = '20px';
  playerDiv.style.left = '20px';
  playerDiv.style.right = 'auto';
  playerDiv.style.zIndex = '9998';

  // Inject the inner HTML
  playerDiv.innerHTML = PLAYER_HTML_TEMPLATE(audioUrl);
  document.body.appendChild(playerDiv);

  // Get element references and attach listeners
  audioElement = playerDiv.querySelector('#main-audio-player');
  const closeButton = playerDiv.querySelector('#close-button');
  const dragHandle = playerDiv.querySelector('#player-drag-handle');

  // Attach click and drag listeners
  if (closeButton) closeButton.addEventListener('click', window.hidePlayer);

  if (dragHandle) {
    // Attach pointer listeners
    dragHandle.addEventListener('pointerdown', handleDragStart);
  }

  // Set download file name for the link
  const downloadLink = playerDiv.querySelector('#download-link');
  const filename = audioUrl.split('/').pop().split('?')[0];
  if (downloadLink) downloadLink.download = filename || 'audio_file.mp3';
}


// --- 3. Public Show/Hide Functions ---
window.showPlayer = function (audioUrl) {
  console.log(`[SHOW PLAYER]: Called with URL: ${audioUrl}`);

  if (!playerDiv) {
    createMiniPlayer(audioUrl);
  }

  // **START OF FIX**
  const downloadLink = playerDiv.querySelector('#download-link');
  const filename = audioUrl.split('/').pop().split('?')[0];

  if (downloadLink) {
    // FIX 1: Update the download link's HREF to the current audio URL
    downloadLink.href = audioUrl;

    // FIX 2: Update the download link's suggested file name
    downloadLink.download = filename || 'audio_file.mp3';
  }
  // **END OF FIX**

  if (audioElement && audioElement.src !== audioUrl) {
    audioElement.src = audioUrl;
  }

  if (playerDiv) {
    playerDiv.style.opacity = '1';
    playerDiv.style.visibility = 'visible';
  }
  if (audioElement) {
    audioElement.play().catch(e => console.warn("Autoplay prevented:", e));
  }
}

window.hidePlayer = function () {
  console.log("[HIDE PLAYER]: Hiding audio player DIV.");
  if (audioElement) {
    audioElement.pause();
    audioElement.currentTime = 0;
  }
  if (playerDiv) {
    playerDiv.style.opacity = '0';
    playerDiv.style.visibility = 'hidden';
  }
}


// --- 4. DRAG LOGIC (Pointer Events Only) ---
function handleDragStart(e) {
  if (!playerDiv) return;

  e.preventDefault();

  if (e.pointerId !== undefined) {
    e.currentTarget.releasePointerCapture(e.pointerId);
  }

  const rect = playerDiv.getBoundingClientRect();

  dragOffsetX = e.clientX - rect.left;
  dragOffsetY = e.clientY - rect.top;

  isDragging = true;
  playerDiv.style.zIndex = '9999';

  document.addEventListener('pointermove', dragMove);
  document.addEventListener('pointerup', dragEnd);
}

function updatePlayerPosition() {
  if (!playerDiv || !isDragging) {
    pendingUpdate = false;
    return;
  }

  let newLeft = latestClientX - dragOffsetX;
  let newTop = latestClientY - dragOffsetY;

  // Boundary check (5px margin from the edge)
  const maxWidth = window.innerWidth - playerDiv.offsetWidth;
  const maxHeight = window.innerHeight - playerDiv.offsetHeight;

  newLeft = Math.max(5, Math.min(newLeft, maxWidth - 5));
  newTop = Math.max(5, Math.min(newTop, maxHeight - 5));

  // Apply new position
  playerDiv.style.left = `${newLeft}px`;
  playerDiv.style.top = `${newTop}px`;

  // Clear initial positioning properties (in case it started bottom/right)
  playerDiv.style.bottom = 'auto';
  playerDiv.style.right = 'auto';

  pendingUpdate = false;
}

function dragMove(e) {
  if (!isDragging || !playerDiv) return;
  e.preventDefault();

  latestClientX = e.clientX;
  latestClientY = e.clientY;

  if (!pendingUpdate) {
    requestAnimationFrame(updatePlayerPosition);
    pendingUpdate = true;
  }
}

function dragEnd() {
  if (isDragging) {
    isDragging = false;
    playerDiv.style.zIndex = '9998';

    document.removeEventListener('pointermove', dragMove);
    document.removeEventListener('pointerup', dragEnd);

    if (pendingUpdate) {
      requestAnimationFrame(updatePlayerPosition);
    }
  }
}


// ----------------------------------------------------------------------------------
// --- 5. The Link Conversion Function ----------------------------------------------
// ----------------------------------------------------------------------------------
/**
 * Finds all MP3 links in the given document and converts them to call the parent's function.
 * @param {Document} doc - The iframe's content document.
 */
function convertLinksToOnclick(doc) {
  const mp3Links = doc.querySelectorAll('a[href$=".mp3"], a[href$=".MP3"]');

  if (mp3Links.length === 0) {
    console.log("  [CONVERSION]: No MP3 links found for conversion.");
    return;
  }

  console.log(`  [CONVERSION]: Found ${mp3Links.length} MP3 links. Converting...`);

  mp3Links.forEach(link => {
    let audioUrl;

    try {
      const urlObject = new URL(link.href);
      audioUrl = urlObject.pathname + urlObject.search + urlObject.hash;

    } catch (e) {
      console.warn("  [CONVERSION]: URL API failed. Falling back to link.pathname.", e);
      audioUrl = link.pathname;
    }

    if (audioUrl && audioUrl.charAt(0) !== '/') {
      audioUrl = '/' + audioUrl;
    }

    if (link.dataset.alwbConverted === 'true') {
      return;
    }

    link.onclick = function (e) {
      e.preventDefault();
      e.stopPropagation();
      window.showPlayer(audioUrl);
      console.log(`  [CONVERSION]: Playing URL: ${audioUrl}`);
      return false;
    };

    link.href = 'javascript:void(0)';
    // Kept for backward compatibility if other scripts check this data attribute
    link.dataset.alwbConverted = 'true';
  });

  console.log("  [CONVERSION]: All MP3 links successfully converted to custom player calls.");
}

// ----------------------------------------------------------------------------------
// --- 6. The Robust Initialization Function ----------------------------------------
// ----------------------------------------------------------------------------------
/**
 * Initiates the search for the FrameText element and, once found, sets up the load handler.
 */
function initializeAudioInterception() {

  if (!initialSearchLogged) {
    // Updated console message
    console.log("AUDIO PLAYER: Starting element search. Polling every 50ms until found...");
    initialSearchLogged = true;
  }

  const frameText = document.getElementById('FrameText');

  if (!frameText) {
    setTimeout(initializeAudioInterception, 50);
    return;
  }

  // Updated console message
  console.log("AUDIO PLAYER: Element 'FrameText' found. Attaching handler.");

  const handleFrameLoad = function () {
    try {
      if (!frameText.contentWindow || !frameText.contentWindow.document) {
        return;
      }

      const iframeDocument = frameText.contentWindow.document;

      if (iframeDocument.readyState === 'complete') {
        console.log(" [HANDLER]: Frame content is complete. Starting link conversion.");

        convertLinksToOnclick(iframeDocument);

        frameText.onload = handleFrameLoad;

      } else {
        setTimeout(handleFrameLoad, 100);
      }

    } catch (e) {
      console.error(" [ERROR]: Frame access failure or handler error.", e);
    }
  };

  // 1. Attach to the native onload event
  frameText.onload = handleFrameLoad;

  // 2. Execute immediately to catch the initial load
  handleFrameLoad();
}


// --- 7. Start the entire process immediately ---
injectStyles();
initializeAudioInterception();

// ------------------------------------------------------------------
// --- 8. Android Detection Logic  ---
// ------------------------------------------------------------------
/**
 * Generates the correct URL for a score document based on the ONLY condition that requires the viewer: Android.
 * Rules:
 * - IF Android: Use the custom viewer URL (requires full path: /media/scores/...).
 * - ELSE: Use the direct PDF link (scoreMediaRoot).
 */
// --- CORE URL CONSTANTS ---
const rootPrefix = 'https://dcs.goarch.org/';
const scoreViewerBase = new URL('js/viewer/web/viewer.html', document.baseURI).href + '?file=/';
const scoreMediaRoot = rootPrefix + 'media/scores/';
const audioMediaRoot = rootPrefix + 'media/recordings/';

function getScoreUrlFinalAndSimplest(fullScorePath) {
  const userAgent = navigator.userAgent;

  // Check if the device is Android (the ONLY condition that requires the viewer)
  const isAndroid = /Android/i.test(userAgent);

  if (isAndroid) {
    // Log when Android IS detected
    console.log("[PDF Logic] DETECTED: Android (Viewer ENABLED).");

    // 🚨 ADJUSTMENT: We must manually prepend 'media/scores/' to the file path 
    // because the new scoreViewerBase only ends with '?file=/'
    const fullViewerPath = scoreMediaRoot.replace(rootPrefix, '') + fullScorePath;

    // Optionally, log the final URL being used
    // console.log(`[PDF Logic] Viewer URL: ${scoreViewerBase + fullViewerPath}`);

    return scoreViewerBase + fullViewerPath;
  }

  // All other platforms (iOS/iPadOS, Mac, Windows, etc.) bypass the viewer

  // Log when Android IS NOT detected (covering all other platforms)
  console.log("[PDF Logic] DETECTED: Non-Android (Viewer DISABLED).");

  // Optionally, log the final URL being used
  // console.log(`[PDF Logic] Direct URL: ${scoreMediaRoot + fullScorePath}`);

  return scoreMediaRoot + fullScorePath;
}

/**
 * Function to dynamically find elements, parse their data-keys, and replace 
 * them with a dropdown menu containing links for Scores (PDFs) and Audio (MP3s).
 */
function generateDynamicLinks() {
  console.log('✅ Function generateDynamicLinks() started.');

  // --- CRITICAL CONFIGURATION: DEFINE ALL PERSON CODES HERE ---
  const PERSON_MAP = {
    en: { audio: { default: 'dedes' }, score: { w: 'dedes', b: 'theodoridis' } },
    gr: { audio: { default: 'dedes' }, score: { w: 'dedes', b: 'theodoridis' } }
  };
  // -------------------------------------------------------------


  const dataKeyAttribute = 'data-key';
  let dropdownCounter = 1;

  // NOTE: initializeExistingAudio is no longer needed/used, but we keep the variable for reference
  const initializeExistingAudio = typeof initializeAudioInterception === 'function'
    ? initializeAudioInterception
    : null;

  const targetElements = document.querySelectorAll(`span.melody [${dataKeyAttribute}]`);
  console.log(`🔎 Found ${targetElements.length} element(s) to process.`);

  targetElements.forEach((span, index) => {

    // --- 1. Exclusion Check & Parsing ---
    if (span.classList.contains('dummy')) { console.log(`--- Processing Element ${index + 1} ---`); console.log('   ⚠️ SKIPPING: Element has class "dummy".'); return; }
    const fullKeyValue = span.getAttribute(dataKeyAttribute);
    if (!fullKeyValue) { console.log('   ⚠️ SKIPPING: Data Key was empty.'); return; }
    const originalMelodyName = span.textContent.trim();
    if (originalMelodyName.length === 0) { console.log('   ⚠️ SKIPPING: Original text content is empty.'); return; }

    // --- 2. Language/Context Check ---
    const parentTD = $(span).closest('td');
    let langCode = 'en';
    if (parentTD.hasClass('leftCell')) { langCode = 'gr'; }
    else if (parentTD.hasClass('rightCell')) { langCode = 'en'; }

    const dropdownID = `jqm-dropdown-${Date.now()}-${dropdownCounter++}`;

    // --- 3. Data Key Parsing (omitted for brevity) ---
    const initialParts = fullKeyValue.split('|');
    const prefixPart = initialParts[0];
    let suffixPart = initialParts.pop();

    const prefixSegments = prefixPart.split('.');
    let bookSegment = prefixSegments[0] || 'book_missing';
    let segmentA = prefixSegments[1] || 'seg_missing';
    let modeSegment = (prefixSegments.length >= 3 && prefixSegments[2]) ? prefixSegments[2].split('_')[0] : 'm0';

    const lastDotIndex = suffixPart.lastIndexOf('.');
    let fileNameSegment = suffixPart;
    if (lastDotIndex !== -1) { fileNameSegment = suffixPart.substring(0, lastDotIndex); }
    const prefixToRemove = 'heAU.';
    if (fileNameSegment.startsWith(prefixToRemove)) { fileNameSegment = fileNameSegment.slice(prefixToRemove.length); }

    // --- 4. Construct Path Base Segments (book/section/mode) ---
    const pathSegments = `${bookSegment}/${segmentA}/${modeSegment}/`;

    // ------------------------------------------------------------------
    // --- 5. CREATE DROPDOWN TRIGGER LINK (omitted for brevity) ---
    // ------------------------------------------------------------------
    const melodyLink = document.createElement('a');
    melodyLink.href = '#';
    melodyLink.textContent = originalMelodyName;
    melodyLink.setAttribute('data-jqm-dropdown', `#${dropdownID}`);
    melodyLink.title = 'Select notation score or audio.';

    // ------------------------------------------------------------------
    // --- 6. CREATE DROPDOWN CONTENT (Staff, Byzantine, Audio) ---
    // ------------------------------------------------------------------

    const dropdownDiv = document.createElement('div');
    dropdownDiv.id = dropdownID;
    dropdownDiv.className = 'jqm-dropdown jqm-dropdown-tip alwb-media-dropdown-div';

    const dropdownList = document.createElement('ul');
    dropdownList.className = 'jqm-dropdown-menu jqm-dropdown-relative alwb-media-dropdown-menu';

    const linkOptions = [
      { type: 'score', notation: 'w', label: 'Staff' },
      { type: 'score', notation: 'b', label: 'Byzantine' },
      { type: 'audio', notation: null, label: 'Audio' }
    ];

    linkOptions.forEach(option => {
      let finalUrl = '';
      let targetAttr = '';
      let personCode = '';
      let linkClasses = '';

      if (option.type === 'score') {
        personCode = PERSON_MAP[langCode].score[option.notation];

        // 1. Construct the file path *relative to the /media/scores/ directory*
        const scoreFilePath =
          `${personCode}/` +
          `${langCode}/` +
          pathSegments +
          `${option.notation}/`;

        const fullScorePath = scoreFilePath + fileNameSegment + '.pdf';

        // 2. APPLY THE FIX
        finalUrl = getScoreUrlFinalAndSimplest(fullScorePath);

        targetAttr = 'FrameScore';

      } else { // Audio
        personCode = PERSON_MAP[langCode].audio.default;

        const audioFilePath =
          `${personCode}/` +
          `${langCode}/` +
          pathSegments;

        finalUrl = audioMediaRoot + audioFilePath + fileNameSegment + '.mp3';
        linkClasses = 'audio-link-trigger'; // Class for player interception
      }

      const listItem = document.createElement('li');
      const linkElement = document.createElement('a');

      linkElement.href = finalUrl;
      linkElement.textContent = option.label;

      if (targetAttr) {
        linkElement.target = targetAttr;
      }
      if (linkClasses) {
        linkElement.className = linkClasses;
      }

      listItem.appendChild(linkElement);
      dropdownList.appendChild(listItem);
    });

    // Assemble the dropdown structure
    dropdownDiv.appendChild(dropdownList);

    // --- 7. FINAL REPLACEMENT (omitted for brevity) ---
    span.innerHTML = '';
    span.appendChild(melodyLink);
    span.appendChild(dropdownDiv);
  });

  // -----------------------------------------------------------------------
  // --- POST-PROCESSING: MANUAL CLICK BINDING FOR AUDIO (CORRECTED) ---
  // The core player logic is in window.showPlayer(audioUrl). Call it directly.
  $('body').on('click', '.audio-link-trigger', function (e) {
    e.preventDefault(); // Stop the browser from navigating

    const audioUrl = $(this).attr('href');
    const $link = $(this);

    console.log(`🎤 Click intercepted. DIRECTLY calling window.showPlayer with URL: ${audioUrl}`);

    // **FIX**: Call window.showPlayer, the public function that handles creation/update/playback.
    if (typeof window.showPlayer === 'function') {
      window.showPlayer(audioUrl);
    } else {
      console.warn('⚠️ window.showPlayer() function not found. Audio link may not play.');
    }

    // Hide the dropdown menu (good UX practice)
    $link.closest('.jqm-dropdown').removeClass('jqm-dropdown-open');
  });
  console.log('⚙️ Applied jQuery click handler, calling window.showPlayer for playback.');
  // -----------------------------------------------------------------------

  // -----------------------------------------------------------------------
  // --- INITIAL ATTACHMENT ---
  // ALWB.JS already calls initializeAudioInterception() globally, so we skip this here.
  // If you run this code after the ALWB.JS code, the function will already be called.
  // We only need to ensure the dynamic links call the right playback function (showPlayer).
  // -----------------------------------------------------------------------

  console.log('✅ Function generateDynamicLinks() finished.');
}

// ------------------------------------------------------------------
// --- jQuery Execution Wrapper ---
// NOTE: Make sure the ALWB.JS code runs BEFORE this wrapper.
$(function () {
  generateDynamicLinks();
});
// ------------------------------------------------------------------

/**
 * The name of this service as listed on its day's index page
 * (indexes/YYYYMMDD.html, the row whose link opens h/s/YYYY/MM/DD/<code>/…),
 * e.g. "Readings for the Day". Used as the PDF running header. Returns '' if
 * this is not a daily service page or the index page cannot be read.
 */
var serviceNameFromIndex = null; // fetched once per page
async function getServiceNameFromIndex() {
  if (serviceNameFromIndex !== null) return serviceNameFromIndex;
  serviceNameFromIndex = '';
  var match = window.location.pathname.match(/\/h\/s\/(\d{4})\/(\d{2})\/(\d{2})\/([a-z]+\d*)\//i);
  if (!match) return serviceNameFromIndex;
  var servicePath = 'h/s/' + match[1] + '/' + match[2] + '/' + match[3] + '/' + match[4].toLowerCase() + '/';
  try {
    // Relative to the pages' <base href> (the dcs folder)
    var response = await fetch('indexes/' + match[1] + match[2] + match[3] + '.html');
    if (!response.ok) throw new Error('HTTP error! status: ' + response.status);
    var indexDoc = new DOMParser().parseFromString(await response.text(), 'text/html');
    var currentName = '';
    indexDoc.querySelectorAll('tr').forEach(function (row) {
      if (serviceNameFromIndex) return;
      var nameEl = row.querySelector('.index-service-day');
      if (row.classList.contains('index-service-day-tr') && nameEl) currentName = nameEl.textContent.trim();
      row.querySelectorAll('a[href]').forEach(function (link) {
        var href = (link.getAttribute('href') || '').toLowerCase().replace(/^\.\//, '');
        if (currentName && href.indexOf(servicePath) === 0) serviceNameFromIndex = currentName;
      });
    });
  } catch (error) {
    console.warn('[export] Could not read the service name from the index page:', error);
  }
  return serviceNameFromIndex;
}

async function performUnifiedExport(format) {
  const currentDoc = document;

  // Locate all three tables
  const coverTable = currentDoc.getElementById('coverTable');
  const creditsTable = currentDoc.getElementById('creditsTable');
  const biTable = currentDoc.getElementById('biTable') || currentDoc.querySelector('table');

  if (!biTable && !coverTable && !creditsTable) return;

  // One language shown (G or E view, or a one-language service): the service
  // is exported as a single flow of text in two newspaper columns.
  // Both languages (B view): exported as the side-by-side table.
  const firstRow = biTable ? biTable.querySelector('tr') : null;
  const isOneLanguageService = firstRow ? (Array.from(firstRow.cells).length === 1) : false;
  const isSingleColumn = isOneLanguageService || languageView !== 'both';

  let exportContainer = currentDoc.createElement('div');
  exportContainer.className = 'dcs-export-wrapper';

  // Helper to clone and sanitize any table.
  // asTextFlow: turn the visible cells into a flow of blocks (for newspaper
  // columns); otherwise keep the table (cover and credits always fill the width).
  function processTable(tableEl, asTextFlow) {
    if (!tableEl) return null;

    if (asTextFlow) {
      const wrapper = currentDoc.createElement('div');
      wrapper.className = 'table-single-col-wrapper';
      const cells = tableEl.querySelectorAll('td');
      cells.forEach(cell => {
        const row = cell.closest('tr');
        if (row) {
          const style = window.getComputedStyle(row);
          if (style.display === 'none' || style.visibility === 'hidden') return;
        }
        // Skip the language that is hidden in the G / E view
        const cellStyle = window.getComputedStyle(cell);
        if (cellStyle.display === 'none' || cellStyle.visibility === 'hidden') return;

        const block = currentDoc.createElement('div');
        block.className = cell.className + ' dcs-block-unit';
        block.innerHTML = cell.innerHTML;

        cleanElement(block, isSingleColumn);

        const text = block.textContent.replace(/[\s\u00a0\t\n\r]/g, '');
        if (text.length > 0 || block.querySelector('img')) {
          wrapper.appendChild(block);
        }
      });
      return wrapper;
    } else {
      const tableClone = tableEl.cloneNode(true);
      const rows = tableClone.querySelectorAll('tr');
      rows.forEach(row => {
        const liveEl = currentDoc.getElementById(row.id);
        if (liveEl) {
          const style = window.getComputedStyle(liveEl);
          if (style.display === 'none' || style.visibility === 'hidden' || liveEl.offsetParent === null) {
            row.remove();
            return;
          }
        }
        row.querySelectorAll('td').forEach(td => cleanElement(td, asTextFlow));
        const text = row.textContent.replace(/[\s\u00a0\t\n\r]/g, '');
        if (text.length === 0 && !row.querySelector('img')) {
          row.remove();
        }
      });
      return tableClone;
    }
  }

  function cleanElement(el, singleColMode) {
    const selectorsToRemove = [
      'script', 'style', '.jqm-dropdown', '.key', '.noprintdesig',
      '[style*="display: none"]', '[style*="display:none"]',
      '.nodisplay', '.noprintactor', '.noprintrub', '.noprintprayer',
      '[class^="bcc_"]', '[class*=" bcc_"]', '[class^="ecc_"]', '[class*=" ecc_"]',
      '[class^="bmc_"]', '[class*=" bmc_"]', '[class^="emc_"]', '[class*=" emc_"]',
      '[class^="brc_"]', '[class*=" brc_"]', '[class^="erc_"]', '[class*=" erc_"]',
      '[class^="bkmrk"]', '[class*=" bkmrk"]',
      '[class^="source"]', '[class*=" source"]',
      '.dummy', '.sbparishname'
    ];
    el.querySelectorAll(selectorsToRemove.join(',')).forEach(item => item.remove());

    const classesToUnwrap = [
      '.achoir', '.aclergy', '.adeacon', '.ahierarch',
      '.dchoir', '.dclergy', '.ddeacon', '.dhierarch',
      '.dpeople', '.dpriest', '.dwachoir', '.dwadeacon',
      '.kvp'
    ];
    classesToUnwrap.forEach(s => {
      el.querySelectorAll(s).forEach(item => {
        item.replaceWith(...item.childNodes);
      });
    });

    el.querySelectorAll('*').forEach(child => {
      child.style.float = 'none';
      child.style.position = 'static';
      if (singleColMode) {
        child.style.width = 'auto';
        child.style.maxWidth = '100%';
      }
    });
  }

  // Append processed sections in sequence
  if (coverTable) {
    const coverSection = currentDoc.createElement('div');
    coverSection.className = 'export-section-cover';
    const processedCover = processTable(coverTable, false);
    if (processedCover) {
      coverSection.appendChild(processedCover);
      exportContainer.appendChild(coverSection);
    }
  }

  if (creditsTable) {
    const creditsSection = currentDoc.createElement('div');
    creditsSection.className = 'export-section-credits';
    const processedCredits = processTable(creditsTable, false);
    if (processedCredits) {
      creditsSection.appendChild(processedCredits);
      exportContainer.appendChild(creditsSection);
    }
  }

  if (biTable) {
    const biSection = currentDoc.createElement('div');
    biSection.className = 'export-section-service';
    const processedBi = processTable(biTable, isSingleColumn);
    if (processedBi) {
      biSection.appendChild(processedBi);
      exportContainer.appendChild(biSection);
    }
  }

  const fileName = currentDoc.title || "Service_Export";

  // Running header: the service's name on that day's index page (getServiceNameFromIndex),
  // so the wording is maintained in one place, the indexes. Only if the index page
  // cannot be read: a generic name from the title's code family.
  let displayTitle = await getServiceNameFromIndex();
  if (!displayTitle) {
    displayTitle = "Divine Services";
    if (fileName.includes('.li')) displayTitle = "Divine Liturgy";
    else if (fileName.includes('.ma')) displayTitle = "Matins";
    else if (fileName.includes('.ve')) displayTitle = "Vespers";
  }

  if (format === 'word') {
    await generateWordFile(exportContainer, fileName, isSingleColumn, displayTitle);
  } else {
    await generatePDFFile(exportContainer, fileName, isSingleColumn, displayTitle);
  }
}

function generatePDFFile(element, filename, isSingleColumn, displayTitle = "Divine Services") {
  const clone = element.cloneNode(true);

  // 1. Which language the current view (G / B / E buttons) hides.
  // (Not detected from hidden cells: the cover and credits always hide one
  // language, which made every export look one-language.)
  const hideGreek = languageView === 'en' || document.body.classList.contains('english-only');
  const hideEnglish = languageView === 'gr' || document.body.classList.contains('greek-only');

  // 2. Remove hidden language cells
  if (hideGreek) {
    clone.querySelectorAll('td.leftCell, .leftCell').forEach(el => el.remove());
  }
  if (hideEnglish) {
    clone.querySelectorAll('td.rightCell, .rightCell').forEach(el => el.remove());
  }

  // 3. Remove standard hidden elements
  const hiddenSelectors = '.nodisplay, .noprintactor, .noprintrub, .noprintprayer, [style*="display: none"], .sbparishname';
  clone.querySelectorAll(hiddenSelectors).forEach(el => el.remove());

  // 4. Clean up empty rows
  clone.querySelectorAll('tr').forEach(tr => {
    if (!tr.textContent.trim()) tr.remove();
  });

  // 5. Strip trailing empty nodes
  const children = clone.querySelectorAll('p, div, br');
  for (let i = children.length - 1; i >= 0; i--) {
    const node = children[i];
    if (!node.textContent.trim() && !node.querySelector('img')) {
      node.remove();
    } else {
      break;
    }
  }

  // 6. Open print window
  const printWin = window.open('', '_blank', 'width=900,height=800');
  const rootURL = new URL('./', document.baseURI).href;

  printWin.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <base href="${rootURL}">
            <title>${filename}</title>
            <link rel="stylesheet" href="css/dcs_word_styles.css">
            <style>
                /* Named Page Rules to isolate Header/Footer to Service section */
                @page {
                    size: 8.5in 11in;
                    margin-top: 1.1in; 
                    margin-right: 0.75in;
                    margin-bottom: 1.0in;
                    margin-left: 0.75in;
                }

                /* Cover Page: No header or footer */
                /* Cover and credits pages are not counted (counter-increment: page 0),
                   so the service starts at page 1. (counter-reset on an element,
                   as the service section had, is ignored by browsers.) */
                @page coverPage {
                    counter-increment: page 0;
                    margin-top: 1.0in;
                    margin-bottom: 1.0in;
                    @top-center { content: none; border: none; }
                    @bottom-left { content: none; border: none; }
                    @bottom-right { content: none; border: none; }
                }

                /* Credits Page: No header or footer */
                @page creditsPage {
                    counter-increment: page 0;
                    margin-top: 1.0in;
                    margin-bottom: 1.0in;
                    @top-center { content: none; border: none; }
                    @bottom-left { content: none; border: none; }
                    @bottom-right { content: none; border: none; }
                }

                /* Service Page Header/Footer */
                @page servicePage {
                    @top-center {
                        content: "${String(displayTitle).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}";
                        font-family: "Times New Roman", serif;
                        font-size: 11pt;
                        color: #a91827;
                        width: 100%;
                        border-bottom: 0.4pt solid #C0C0C0;
                        vertical-align: bottom;
                        padding-bottom: 5pt; 
                        margin-bottom: 10pt;
                    }
                }

                @page servicePage:right {
                    @bottom-left {
                        content: "Powered by Digital Chant Stand: A National Ministry of the Greek Orthodox Archdiocese of America";
                        font-family: serif; font-size: 8pt; font-style: italic; color: #a91827;
                        border-top: 0.1pt solid #a91827;
                        vertical-align: top;
                        padding-top: 10pt;
                    }
                    @bottom-right {
                        content: counter(page);
                        font-family: serif; font-size: 9pt; color: #a91827;
                        border-top: 0.1pt solid #a91827;
                        vertical-align: top;
                        padding-top: 10pt;
                        text-align: right;
                    }
                }

                @page servicePage:left {
                    @bottom-left {
                        content: counter(page);
                        font-family: serif; font-size: 9pt; color: #a91827;
                        border-top: 0.1pt solid #a91827;
                        vertical-align: top;
                        padding-top: 10pt;
                        text-align: left;
                    }
                    @bottom-right {
                        content: "Powered by Digital Chant Stand: A National Ministry of the Greek Orthodox Archdiocese of America";
                        font-family: serif; font-size: 8pt; font-style: italic; color: #a91827;
                        border-top: 0.1pt solid #a91827;
                        vertical-align: top;
                        padding-top: 10pt;
                        text-align: right;
                    }
                }

                html, body {
                    height: auto !important;
                    overflow: visible !important;
                    margin: 0; padding: 0;
                }

                /* Assign sections to named pages and enforce hard page breaks */
                .export-section-cover {
                    page: coverPage;
                    page-break-after: always;
                    break-after: page;
                }

                .export-section-credits {
                    page: creditsPage;
                    page-break-after: always;
                    break-after: page;
                }

                .export-section-service {
                    page: servicePage;
                }

                .dcs-export-container {
                    display: block !important;
                    width: 100% !important;
                }

                p, td {
                    orphans: 2 !important;
                    widows: 2 !important;
                }

                /* Column flow applied exclusively to biTable service section */
                .export-section-service.newspaper-flow {
                    column-count: ${isSingleColumn ? '2' : '1'} !important;
                    column-gap: 30pt;
                    column-fill: auto !important;
                }

                p.actor, p.designation, p.mixed, p.mode, p.melody, p.name, p.servicesourcestitle {
                    break-after: avoid !important;
                    break-inside: avoid !important;
                    page-break-after: avoid !important;
                }

                table {
                    table-layout: fixed;
                    width: 100% !important;
                    border-collapse: collapse;
                }

                td {
                    word-wrap: break-word;
                    overflow-wrap: break-word;
                }

                .dcs-export-container > *:last-child {
                    margin-bottom: 0 !important;
                }
            </style>
            
            <script>
                window.onload = function() { 
                    setTimeout(() => { 
                        window.print(); 
                    }, 1000); 
                };
            <\/script>
        </head>
        <body>
            <div class="dcs-export-container">
                ${Array.from(clone.children).map(child => {
    if (child.classList.contains('export-section-service')) {
      return `<div class="export-section-service ${isSingleColumn ? 'newspaper-flow' : ''}">${child.innerHTML}</div>`;
    }
    return child.outerHTML;
  }).join('')}
            </div>
        </body>
        </html>
  `);

  printWin.document.close();
}

/**
 * Generates a Word File with Adaptive Headers and Liturgical Styles
 * Handles Newspaper 2-Column layout for English & 1-Column layout for Bilingual tables.
 * Version: 2026-08-07_Column_Aligned
 * (Moved here from js/sb/common-utilities.js so the DCS site has one copy;
 * called by performUnifiedExport('word'), also from Service Builder panels.)
 */
async function generateWordFile(element, filename, isSingleColumn = null, displayTitle = "Divine Services") {
  const clone = element.cloneNode(true);

  // STEP 1: HARD REMOVALS & CLEANUP
  const hiddenSelectors = `
        .nodisplay, .noprintactor, .noprintrub, .noprintprayer, .sbparishname,
        [style*="display: none"], [class^="source"], [class*=" source"],
        .key, [hidden], .media-group, .media-links, .jqm-dropdown, .noprint,
        i, script, style, [class^="bmc"], [class*=" bmc"], [class^="emc"],
        [class*=" emc"], [class^="brc"], [class*=" brc"], [class^="erc"], [class*=" erc"]
    `;
  clone.querySelectorAll(hiddenSelectors).forEach(el => el.remove());

  // Remove the language the G / E view hides (as generatePDFFile does), even if
  // some of its cells were showing on the page
  if (languageView === 'en') clone.querySelectorAll('.leftCell').forEach(el => el.remove());
  if (languageView === 'gr') clone.querySelectorAll('.rightCell').forEach(el => el.remove());

  // Remove the page's own background colors (the yellow of the Greek column set
  // by the G / B / E buttons, Night Mode's black), which are written on the
  // elements themselves. Backgrounds from the Word stylesheet
  // (e.g. p.alttext) are kept.
  [clone].concat(Array.from(clone.querySelectorAll('[style]'))).forEach(el => {
    if (!el.style) return;
    el.style.removeProperty('background-color');
    el.style.removeProperty('background');
    if (!el.getAttribute('style')) el.removeAttribute('style');
  });
  clone.querySelectorAll('[bgcolor]').forEach(el => el.removeAttribute('bgcolor'));

  // STEP 2: CLASS SCRUBBER
  const classesToScrub = [
    'kvp', 'achoir', 'aclergy', 'adeacon', 'ahierarch', 'apeople',
    'apriest', 'areader', 'dchoir', 'dclergy', 'ddeacon',
    'dhierarch', 'dpeople', 'dpriest', 'dreader', 'dwachoir',
    'dwaclergy', 'dwadeacon', 'dwahierarch', 'dwapeople',
    'dwapriest', 'dwareader', 'achclhi', 'aclhi', 'adebl', 'adepr',
    'aprhi', 'dclhi', 'ddepr', 'ddebl', 'dprhi', 'dwadebl', 'dwadepr', 'dwaprhi'
  ];

  classesToScrub.forEach(className => {
    clone.querySelectorAll('.' + className).forEach(el => {
      el.classList.remove(className);
      if (el.hasAttribute('data-key')) el.removeAttribute('data-key');
      if (el.classList.length === 0) el.removeAttribute('class');
    });
  });

  // STEP 3: DROP-CAP RESET
  clone.querySelectorAll('[class*="dropcap"], [class*="first-letter"]').forEach(el => {
    el.style.float = "none";
    el.style.display = "inline";
  });

  // STEP 4: PAGE COLUMNS
  // The Word export is for people who want to edit the service and make their
  // own version, so it is always one full-width column (easiest to edit);
  // they can switch to two columns in Word themselves. The G / E views are
  // still exported as one language, and B as the Greek/English table.
  const wordColumnCount = 1;

  // STEP 5: CSS STYLES
  const cssPath = new URL('css/dcs_word_styles.css', document.baseURI).href; // this site's copy
  let cssText = "";

  try {
    const response = await fetch(`${cssPath}?v=${Date.now()}`);
    if (response.ok) {
      cssText = await response.text();
    }
  } catch (e) {
    console.warn("Using inline styles only due to CSS fetch error:", e);
  }

  // STEP 6: HTML TEMPLATE BUILDING
  const htmlContent = `
        <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
        <head>
            <meta charset='utf-8'>
            <style>
                @page Section1 {
                    size: 8.5in 11.0in;
                    margin: .75in;
                    mso-columns: ${wordColumnCount};
                    mso-column-sep: .25in;
                    mso-header-margin: 0.5in;
                    mso-footer-margin: 0.5in;
                }
                div.Section1 {
                    page: Section1;
                }
                body {
                    font-family: "Times New Roman", serif;
                }
                p, td {
                    mso-pagination: widow-orphan;
                }
                table {
                    width: 100%;
                    border-collapse: collapse;
                    table-layout: auto;
                }

                ${cssText}

                .actor, .red, .boldred, .rubric {
                    color: #a91827 !important;
                }

                .service-header {
                    text-align: center;
                    font-size: 11pt;
                    color: #a91827;
                    border-bottom: 0.5pt solid #C0C0C0;
                    margin-bottom: 15pt;
                    padding-bottom: 5pt;
                    font-weight: bold;
                }
            </style>
        </head>
        <body>
            <div class="Section1">
                <p class="service-header">${displayTitle}</p>
                ${clone.innerHTML}
            </div>
        </body>
        </html>`;

  // STEP 7: DOWNLOAD INITIATION & MEMORY CLEANUP
  const blob = new Blob(['﻿' + htmlContent], { type: 'application/msword' });
  const blobUrl = URL.createObjectURL(blob);

  const link = document.createElement('a');
  const safeFileName = filename.replace(/[/\\?%*:|"<>]/g, '-');

  link.href = blobUrl;
  link.download = `${safeFileName}.doc`;

  document.body.appendChild(link);
  link.click();

  document.body.removeChild(link);
  URL.revokeObjectURL(blobUrl);
}


// True if the GR-EN file at this address (relative or absolute) is on the site
function bilingualServiceExists(url) {
  return fetch(url, { method: 'HEAD', cache: 'no-store' })
    .then(response => response.ok)
    .catch(() => false); // can't tell (e.g. offline): keep what was asked for
}

/**
 * Only the bilingual (GR-EN) services are published. A service opened in its
 * EN or GR folder (old bookmark, link from elsewhere) is reopened in GR-EN,
 * if that file exists; otherwise it stays as it is.
 */
function openBilingualService() {
  const match = window.location.pathname.match(/^(.*\/h\/s\/\d{4}\/\d{2}\/\d{2}\/[^\/]+\/)(en|gr)\/(index\.html)?$/i);
  if (!match) return;
  const bilingualUrl = match[1] + 'gr-en/index.html';
  bilingualServiceExists(bilingualUrl).then(exists => {
    if (exists) window.location.replace(bilingualUrl + window.location.search + window.location.hash);
  });
}
openBilingualService();

/* ********************* NEW MATINS ORDINARY */

// Whether the Matins Ordinary was inserted into this page when it loaded, and a
// promise for when that step has finished. The Service Builder Matins panels
// (sb-embed.js) wait for it and start with their Ordinary options matching the page.
var matinsOrdinaryInserted = false;
var matinsOrdinaryReady = Promise.resolve();

async function fetchMatinsHTML() {

  const currentUrl = window.location.href.toLowerCase();
  const referrerUrl = (document.referrer || "").toLowerCase();

  // Exclude sb-matins.html and sb-hmatins.html explicitly
  const isExcludedFile =
    currentUrl.includes('sb-matins.html') ||
    currentUrl.includes('sb-hmatins.html') ||
    referrerUrl.includes('sb-matins.html') ||
    referrerUrl.includes('sb-hmatins.html');

  // Must contain /ma/ or /ma[digit except 2 or 8] in the path
  const maPattern = /\/ma([01345679]|\/)/i;
  const hasAllowedPattern = maPattern.test(currentUrl) || maPattern.test(referrerUrl);

  if (isExcludedFile || !hasAllowedPattern) {
    console.log("insertMatinsOrdinary() blocked via URL pattern check.");
    return; // Exit early
  }

  /* ********************************* */

  let fetchedHTMLContentMat = null;
  let fetchedOk = false;
  try {
    // From the goa site on this page's host (see serviceBuilderSourceUrl)
    const response = await fetch(serviceBuilderSourceUrl('h/b/sb/mat/gr-en/index.html'));

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // Extract raw markup as plain string text
    fetchedHTMLContentMat = await response.text();
    fetchedOk = true;

  } catch (error) {
    console.error(`Could not fetch "mat":`, error);

    const errorFallbackHTML = `<p style="color:red; font-weight:bold;">Error loading target template asset (mat).</p>`;

    fetchedHTMLContentMat = errorFallbackHTML;

  }
  console.log("Fetch complete!");

  let swapMapping;
  try {
    swapMapping = await loadSwapMapping();
  } catch (error) {
    console.error(error.message);
    return;
  }
  matinsOrdinaryInserted = fetchedOk;
  executeContentSwap(swapMapping['matins_ordinary_section1_paschal_yes'], fetchedHTMLContentMat);
  executeContentSwap(swapMapping['matins_ordinary_section1_ascension_yes'], fetchedHTMLContentMat);
  executeContentSwap(swapMapping['matins_ordinary_section1_normal_yes'], fetchedHTMLContentMat);
  executeContentSwap(swapMapping['matins_ordinary_section2_prayers_yes'], fetchedHTMLContentMat);
  executeContentSwap(swapMapping['matins_ordinary_section3_psalms_litany_yes'], fetchedHTMLContentMat);
  hideGreekInEnglishOnlyService();
  hideEnglishInGreekOnlyService();
  convertClassToId();
  hideCollapsibleSections();
  reapplyLanguageView();
}

/**
 * Replaces the rows between a key's target boundaries with the rows between its
 * source boundaries. The only copy of this function in the DCS site: Service
 * Builder panels call it from their frame (see js/sb/sb-embed.js), passing
 * the service page as targetDoc.
 * sourceHTML: full HTML text of the source document (e.g. a fetched h/b/sb/... page)
 * targetDoc:  document to change (defaults to this page)
 */
function executeContentSwap(key, sourceHTML, targetDoc) {
  if (!key) {
    console.error("executeContentSwap: unknown swap key. Swap aborted.");
    return;
  }

  // Parse the global HTML string directly from memory
  const parser = new DOMParser();
  let sourceDocNode = parser.parseFromString(sourceHTML || '', 'text/html');

  const targetDocNode = targetDoc || window.document;

  // 1. Locate Source Boundaries natively
  const srcStartEl = sourceDocNode.querySelector(`.${key.sourceBegin}`);
  const srcEndEl = sourceDocNode.querySelector(`.${key.sourceEnd}`);
  const srcStart = srcStartEl ? srcStartEl.closest('tr') : null;
  const srcEnd = srcEndEl ? srcEndEl.closest('tr') : null;

  // 2. Locate Target Boundaries natively
  const targetStartEl = targetDocNode.querySelector(`.${key.targetBegin}`);
  const targetEndEl = targetDocNode.querySelector(`.${key.targetEnd}`);
  const targetStart = targetStartEl ? targetStartEl.closest('tr') : null;
  const targetEnd = targetEndEl ? targetEndEl.closest('tr') : null;

  if (!srcStart || !srcEnd || !targetStart || !targetEnd) {
    console.error("One or more boundaries not found. Swap aborted." + key.targetBegin);
    console.log(`srcStart: ${srcStart ? "Found" : "Missing"}`);
    console.log(`srcEnd: ${srcEnd ? "Found" : "Missing"}`);
    console.log(`targetStart: ${targetStart ? "Found" : "Missing"}`);
    console.log(`targetEnd: ${targetEnd ? "Found" : "Missing"}`);
    return;
  }

  // 3. Capture the "Middle" Content
  const contentFromSource = getNextUntilSiblings(srcStart, srcEnd);
  const contentFromTarget = getNextUntilSiblings(targetStart, targetEnd);

  // 4. Perform the Swap in Target Document
  removeNextUntilSiblings(targetStart, targetEnd);
  insertAfter(targetStart, contentFromSource);

  // 5. Perform the Swap in Source Document
  removeNextUntilSiblings(srcStart, srcEnd);
  insertAfter(srcStart, contentFromTarget);
}

/* --- VANILLA HOOK UTILITIES --- */

function getNextUntilSiblings(startNode, endNode) {
  const siblings = [];
  let next = startNode.nextElementSibling;
  while (next && next !== endNode) {
    siblings.push(next.cloneNode(true));
    next = next.nextElementSibling;
  }
  return siblings;
}

function removeNextUntilSiblings(startNode, endNode) {
  let next = startNode.nextElementSibling;
  while (next && next !== endNode) {
    const nodeToRemove = next;
    next = next.nextElementSibling;
    nodeToRemove.remove();
  }
}

function insertAfter(referenceNode, newNodesArray) {
  for (let i = newNodesArray.length - 1; i >= 0; i--) {
    referenceNode.insertAdjacentElement('afterend', newNodesArray[i]);
  }
}

/**
 * Address of a Service Builder source page (h/b/sb/...) in this site, e.g.
 * serviceBuilderSourceUrl('h/b/sb/mat/gr-en/index.html').
 * The pages' <base href> is this site's dcs folder.
 */
function serviceBuilderSourceUrl(path) {
  return new URL(path, document.baseURI).href;
}

/**
 * The swap map lives only in js/sb/sb-swap-mapping.js (the Service Builder's
 * map, which also has the Matins Ordinary entries). This loads it into the
 * page once, as a plain <script> (no RequireJS), when a swap is needed.
 * Resolves with the map (window.swapMapping).
 */
var swapMappingLoaded = null;
function loadSwapMapping() {
  if (!swapMappingLoaded) {
    swapMappingLoaded = new Promise(function (resolve, reject) {
      if (window.swapMapping) return resolve(window.swapMapping);
      var script = document.createElement('script');
      script.src = 'js/sb/sb-swap-mapping.js'; // relative to the pages' <base href> (the dcs folder)
      script.onload = function () { resolve(window.swapMapping); };
      script.onerror = function () {
        swapMappingLoaded = null;
        reject(new Error('Could not load js/sb/sb-swap-mapping.js'));
      };
      document.head.appendChild(script);
    });
  }
  return swapMappingLoaded;
}


/**
 * Fetches the base Matins asset and executes all insertion swaps.
 */
async function loadAndSwapMatinsOrdinary() {
  let fetchedHTMLContentMat = null;

  try {
    // From the goa site on this page's host (see serviceBuilderSourceUrl)
    const response = await fetch(serviceBuilderSourceUrl('h/b/sb/mat/gr-en/index.html'));

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    fetchedHTMLContentMat = await response.text();
  } catch (error) {
    console.error(`Could not fetch "mat":`, error);
    fetchedHTMLContentMat = `<p style="color:red; font-weight:bold;">Error loading target template asset (mat).</p>`;
  }

  console.log("Fetch complete!");

  let swapMapping;
  try {
    swapMapping = await loadSwapMapping();
  } catch (error) {
    console.error(error.message);
    return;
  }

  // Execute insertion swaps using mapping keys
  executeContentSwap(swapMapping['matins_ordinary_section1_paschal_yes'], fetchedHTMLContentMat);
  executeContentSwap(swapMapping['matins_ordinary_section1_ascension_yes'], fetchedHTMLContentMat);
  executeContentSwap(swapMapping['matins_ordinary_section1_normal_yes'], fetchedHTMLContentMat);
  executeContentSwap(swapMapping['matins_ordinary_section2_prayers_yes'], fetchedHTMLContentMat);
  executeContentSwap(swapMapping['matins_ordinary_section3_psalms_litany_yes'], fetchedHTMLContentMat);

  if (typeof hideGreekInEnglishOnlyService === "function") hideGreekInEnglishOnlyService();
  if (typeof hideEnglishInGreekOnlyService === "function") hideEnglishInGreekOnlyService();
  //  hideGreekInEnglishOnlyService();
  //  hideEnglishInGreekOnlyService();
  convertClassToId();
  reapplyLanguageView();
}

/**
 * Clears rows sitting between target boundary markers without requiring a dummy source doc.
 */
function clearContentBetweenBoundaries(key) {
  const targetDocNode = window.document;

  const targetStartEl = targetDocNode.querySelector(`.${key.targetBegin}`);
  const targetEndEl = targetDocNode.querySelector(`.${key.targetEnd}`);

  const targetStart = targetStartEl ? targetStartEl.closest('tr') : null;
  const targetEnd = targetEndEl ? targetEndEl.closest('tr') : null;

  if (!targetStart || !targetEnd) {
    console.error("Target boundaries missing for clearing: " + key.targetBegin);
    return;
  }

  removeNextUntilSiblings(targetStart, targetEnd);
}

/**
 * Clears all injected Matins Ordinary sections from the DOM.
 */
async function removeMatinsOrdinarySections() {
  let swapMapping;
  try {
    swapMapping = await loadSwapMapping();
  } catch (error) {
    console.error(error.message);
    return;
  }
  clearContentBetweenBoundaries(swapMapping['matins_ordinary_section1_paschal_yes']);
  clearContentBetweenBoundaries(swapMapping['matins_ordinary_section1_ascension_yes']);
  clearContentBetweenBoundaries(swapMapping['matins_ordinary_section1_normal_yes']);
  clearContentBetweenBoundaries(swapMapping['matins_ordinary_section2_prayers_yes']);
  clearContentBetweenBoundaries(swapMapping['matins_ordinary_section3_psalms_litany_yes']);

  console.log("Matins Ordinary content cleared.");
}

// ==========================================
// SEARCH ENGINE (Pure logic - no UI/DOM mounting dependencies)
// ==========================================
const SearchEngine = {
  stripAccents(str) {
    return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  },

  clearHighlights(targetDoc) {
    const highlights = targetDoc.querySelectorAll('mark.vs-search-highlight');
    highlights.forEach(mark => {
      const parent = mark.parentNode;
      parent.replaceChild(targetDoc.createTextNode(mark.textContent), mark);
      parent.normalize();
    });
  },

  execute(targetDoc, options) {
    this.clearHighlights(targetDoc);

    const { term, caseSensitive, wholeWord, containerId = 'vsSearchContainer' } = options;
    if (!term || !term.trim()) return [];

    const cleanTerm = this.stripAccents(term);
    const flags = caseSensitive ? 'g' : 'gi';
    let pattern = cleanTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (wholeWord) pattern = `\\b${pattern}\\b`;

    let regex;
    try {
      regex = new RegExp(pattern, flags);
    } catch (e) {
      return [];
    }

    const walker = targetDoc.createTreeWalker(
      targetDoc.body,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode(node) {
          if (!node.textContent.trim()) return NodeFilter.FILTER_SKIP;
          const parentName = node.parentNode.nodeName.toLowerCase();
          if (
            parentName === 'script' ||
            parentName === 'style' ||
            node.parentNode.closest(`#${containerId}`)
          ) {
            return NodeFilter.FILTER_REJECT;
          }
          return NodeFilter.FILTER_ACCEPT;
        }
      }
    );

    const textNodes = [];
    while (walker.nextNode()) {
      textNodes.push(walker.currentNode);
    }

    const matches = [];

    textNodes.forEach(node => {
      const originalText = node.textContent;
      const strippedText = this.stripAccents(originalText);

      let match;
      regex.lastIndex = 0;

      if ((match = regex.exec(strippedText)) !== null) {
        const fragment = targetDoc.createDocumentFragment();
        let lastIdx = 0;

        do {
          const matchStart = match.index;
          const matchEnd = matchStart + match[0].length;

          if (matchStart > lastIdx) {
            fragment.appendChild(targetDoc.createTextNode(originalText.substring(lastIdx, matchStart)));
          }

          const mark = targetDoc.createElement('mark');
          mark.className = 'vs-search-highlight';
          mark.textContent = originalText.substring(matchStart, matchEnd);
          fragment.appendChild(mark);

          matches.push(mark);
          lastIdx = matchEnd;
        } while ((match = regex.exec(strippedText)) !== null);

        if (lastIdx < originalText.length) {
          fragment.appendChild(targetDoc.createTextNode(originalText.substring(lastIdx)));
        }

        node.parentNode.replaceChild(fragment, node);
      }
    });

    return matches;
  }
};

// ==========================================
// SEARCH UI (Pure UI renderer & event binder)
// ==========================================
const SearchUI = {
  styles: `
    .vs-find-container {
      display: inline-flex;
      align-items: center;
      background: #f5f5f5;
      border: 1px solid #ccc;
      border-radius: 2px;
      padding: 1px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    .vs-find-input-wrapper {
      display: inline-flex;
      align-items: center;
      background: #ffffff;
      border: 1px solid #c8c8c8;
      border-radius: 2px;
      padding: 0 2px;
    }
    .vs-find-input-wrapper:focus-within { border-color: #007acc; }
    .vs-find-input {
      border: none;
      outline: none;
      font-size: 12px;
      height: 20px;
      padding: 0 4px;
      width: 75px;
      background: transparent;
    }
    .vs-option-btn, .vs-nav-btn {
      background: transparent;
      border: 1px solid transparent;
      border-radius: 2px;
      cursor: pointer;
      font-size: 11px;
      font-weight: bold;
      height: 20px;
      min-width: 22px;
      padding: 0 4px;
      color: #333;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      user-select: none;
    }
    .vs-option-btn:hover, .vs-nav-btn:hover { background-color: #e1e1e1; }
    .vs-option-btn.active {
      background-color: #c9e2f7;
      border-color: #007acc;
      color: #007acc;
    }
    .vs-status-text {
      font-size: 11px;
      margin-left: 6px;
      color: #666;
      white-space: nowrap;
    }
    mark.vs-search-highlight {
      background-color: #ffe66d !important;
      color: #000000 !important;
      border-radius: 2px;
      padding: 0;
    }
    mark.vs-search-highlight.current-match {
      background-color: #ff9f1c !important;
      color: #ffffff !important;
      outline: 1px solid #d47a00;
    }
  `,

  injectStyles(doc) {
    if (!doc || !doc.head || doc.getElementById('vsSearchStyles')) return;
    const styleEl = doc.createElement('style');
    styleEl.id = 'vsSearchStyles';
    styleEl.textContent = this.styles;
    doc.head.appendChild(styleEl);
  },

  mount({ uiDoc = document, searchDoc = document, mountPoint, instanceId = 'vsSearchContainer' }) {
    if (!mountPoint) return null;
    if (uiDoc.getElementById(instanceId)) return null;

    this.injectStyles(uiDoc);
    if (uiDoc !== searchDoc) {
      this.injectStyles(searchDoc);
    }

    const searchContainer = uiDoc.createElement('span');
    searchContainer.id = instanceId;
    searchContainer.className = 'vs-find-container';
    searchContainer.innerHTML = `
      <div class="vs-find-input-wrapper">
        <input type="text" class="vs-find-input" placeholder="Find" />
        <button type="button" class="vs-option-btn vs-case-btn" title="Match Case">Aa</button>
        <button type="button" class="vs-option-btn vs-word-btn" title="Match Whole Word">[a]</button>
      </div>
      <button type="button" class="vs-nav-btn vs-prev-btn" title="Find Previous (Shift+Enter)">
        <i class="fa fa-arrow-up"></i>
      </button>
      <button type="button" class="vs-nav-btn vs-next-btn" title="Find Next (Enter)">
        <i class="fa fa-arrow-down"></i>
      </button>
      <span class="vs-status-text"></span>
    `;

    mountPoint.appendChild(searchContainer);

    const searchInput = searchContainer.querySelector('.vs-find-input');
    const matchCaseBtn = searchContainer.querySelector('.vs-case-btn');
    const wholeWordBtn = searchContainer.querySelector('.vs-word-btn');
    const prevBtn = searchContainer.querySelector('.vs-prev-btn');
    const nextBtn = searchContainer.querySelector('.vs-next-btn');
    const searchStatus = searchContainer.querySelector('.vs-status-text');

    let matches = [];
    let currentIndex = -1;

    function updateActiveMatch() {
      if (!matches || matches.length === 0) return;
      matches.forEach(m => m && m.classList && m.classList.remove('current-match'));
      const currentMark = matches[currentIndex];
      if (currentMark) {
        currentMark.classList.add('current-match');
        if (typeof currentMark.scrollIntoView === 'function') {
          currentMark.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
      if (searchStatus) {
        searchStatus.textContent = `${currentIndex + 1} of ${matches.length}`;
      }
    }

    function performSearch() {
      if (!searchInput) return;

      const options = {
        term: searchInput.value,
        caseSensitive: matchCaseBtn ? matchCaseBtn.classList.contains('active') : false,
        wholeWord: wholeWordBtn ? wholeWordBtn.classList.contains('active') : false,
        containerId: instanceId
      };

      if (typeof SearchEngine !== 'undefined' && SearchEngine.execute) {
        matches = SearchEngine.execute(searchDoc, options) || [];
      } else {
        matches = [];
      }

      if (matches.length > 0) {
        currentIndex = 0;
        updateActiveMatch();
      } else {
        currentIndex = -1;
        if (searchStatus) {
          searchStatus.textContent = searchInput.value.trim() ? 'No matches' : '';
        }
      }
    }

    function navigate(direction) {
      if (!matches || matches.length === 0) return;
      if (direction === 'next') {
        currentIndex = (currentIndex + 1) % matches.length;
      } else if (direction === 'prev') {
        currentIndex = (currentIndex - 1 + matches.length) % matches.length;
      }
      updateActiveMatch();
    }

    if (searchInput) {
      searchInput.addEventListener('input', performSearch);
      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          navigate(e.shiftKey ? 'prev' : 'next');
        }
      });
    }

    if (matchCaseBtn) {
      matchCaseBtn.addEventListener('click', () => {
        matchCaseBtn.classList.toggle('active');
        performSearch();
      });
    }

    if (wholeWordBtn) {
      wholeWordBtn.addEventListener('click', () => {
        wholeWordBtn.classList.toggle('active');
        performSearch();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => navigate('next'));
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => navigate('prev'));
    }

    return {
      destroy() {
        if (typeof SearchEngine !== 'undefined' && SearchEngine.clearHighlights) {
          SearchEngine.clearHighlights(searchDoc);
        }
        searchContainer.remove();
      }
    };
  }
};

(function () {
  let attempts = 0;
  const maxAttempts = 200; // Poll for up to 10s on slow mobile cold loads

  function initSearchRouter() {
    // 1. Guard: Retry until SearchUI is loaded into window
    if (typeof SearchUI === 'undefined') {
      attempts++;
      if (attempts < maxAttempts) {
        setTimeout(initSearchRouter, 50);
      } else {
        console.error('[SearchUI] Abort: SearchUI library failed to load after cold load.');
      }
      return;
    }

    // 2. Guard: Skip servicesindex.html across all contexts
    const isServicesIndex = window.location.pathname.split('/').pop().toLowerCase() === 'servicesindex.html';
    if (isServicesIndex) {
      console.log('[SearchUI] Abort: servicesindex.html detected.');
      return;
    }

    // Determine Execution Context
    const isInIframe = window.self !== window.top;
    const iframeHostElement = document.getElementById('FrameText');

    // Context C Check: Primary referrer check with URL parameter fallback
    const ref = document.referrer ? document.referrer.toLowerCase() : '';
    const urlParams = new URLSearchParams(window.location.search);

    // Checks referrer OR fallback parameter if mobile browser stripped referrer on cold load
    const isReferrerParish = ref.includes('parish.html') || urlParams.has('parish') || urlParams.get('source') === 'parish';

    if (isInIframe) {
      // -------------------------------------------------------------
      // CONTEXT A: Document inside an iframe
      // -------------------------------------------------------------
      console.log('[SearchUI] Context A: Inside iframe document.');
      mountInAgesMenu(document, 'vsSearchIframeContainer');

    } else if (isReferrerParish) {
      // -------------------------------------------------------------
      // CONTEXT C: Referred by parish.html (Device / Viewport Fixed)
      // -------------------------------------------------------------
      console.log('[SearchUI] Context C: Referred by parish.html. Mounting viewport fixed.');

      // Clean up .agesMenu if present
      const agesMenu = document.querySelector('.agesMenu');
      if (agesMenu) {
        agesMenu.remove();
      }

      const instanceId = 'vsSearchDeviceContainer';

      // Ensure viewport/layout has settled on mobile before mounting
      requestAnimationFrame(() => {
        const existingContainer = document.getElementById(instanceId);
        if (existingContainer) {
          existingContainer.remove();
        }

        const instance = SearchUI.mount({
          uiDoc: document,
          searchDoc: document,
          mountPoint: document.body,
          instanceId: instanceId
        });

        // Apply fixed positioning optimized for touch viewports
        const container = document.getElementById(instanceId);
        if (container) {
          Object.assign(container.style, {
            position: 'fixed',
            top: '12px',
            right: '12px',
            zIndex: '999999',
            margin: '0',
            padding: '0'
          });
        }

        // Silent re-initialization on first mobile touch/focus if listeners are dropped
        let isRebound = false;
        const ensureActiveSearch = function () {
          if (isRebound) return;
          isRebound = true;

          const activeContainer = document.getElementById(instanceId);
          if (activeContainer && typeof SearchUI !== 'undefined') {
            console.log('[SearchUI] Re-binding active listeners on first interaction...');
            SearchUI.mount({
              uiDoc: document,
              searchDoc: document,
              mountPoint: activeContainer,
              instanceId: instanceId
            });
          }
        };

        document.addEventListener('touchstart', ensureActiveSearch, { passive: true, once: true });
        document.addEventListener('focusin', function (e) {
          if (e.target && e.target.closest('#' + instanceId)) {
            ensureActiveSearch();
          }
        }, { once: true });

        console.log('[SearchUI:Context C] Mount status:', instance ? 'Active' : 'Failed');
      });

    } else if (!iframeHostElement) {
      // -------------------------------------------------------------
      // CONTEXT B: Top-level standalone document (No iframe on host)
      // -------------------------------------------------------------
      console.log('[SearchUI] Context B: Standalone document.');
      mountInAgesMenu(document, 'vsSearchStandaloneContainer');
    }

    // Shared Helper for Contexts A & B
    function mountInAgesMenu(targetDoc, instanceId) {
      if (targetDoc._searchUiMounted && targetDoc.getElementById(instanceId)) return;

      const mountPoint = targetDoc.querySelector('.agesMenu');
      if (!mountPoint) {
        console.log('[SearchUI] Abort: .agesMenu element not found.');
        return;
      }

      const clockbox = mountPoint.querySelector('#clockbox');
      if (clockbox) {
        clockbox.remove();
      }

      const instance = SearchUI.mount({
        uiDoc: targetDoc,
        searchDoc: targetDoc,
        mountPoint: mountPoint,
        instanceId: instanceId
      });

      if (instance) {
        targetDoc._searchUiMounted = true;
        // The find box can make the menu bar taller (on phones it has its own
        // row), so move the service text down to match
        if (targetDoc === document && typeof offsetContent === 'function') offsetContent();
      }
    }
  }

  // Execute on DOM interactive, full window load, and pageshow
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSearchRouter);
  } else {
    initSearchRouter();
  }

  window.addEventListener('load', initSearchRouter);
})();


function splitTable() {
  console.log('[splitTable] Function started.');

  const originalTable = document.getElementById('biTable');
  if (!originalTable) {
    console.warn('[splitTable] Aborted: Could not find table with id="biTable".');
    return;
  }
  console.log('[splitTable] Found #biTable:', originalTable);

  const originalTbody = originalTable.tBodies[0] || originalTable.querySelector('tbody');
  if (!originalTbody) {
    console.warn('[splitTable] Aborted: Could not find <tbody> inside #biTable.');
    return;
  }


  // Early return if .sb_pdf_cover_begin is not present
  if (!originalTbody.querySelector('.sb_pdf_cover_begin')) {
    console.warn('[splitTable] Aborted: Could not find element with class "sb_pdf_cover_begin" inside #biTable.');
    return;
  }

  const container = originalTable.parentNode;
  console.log('[splitTable] Parent container identified:', container);

  const coverTable = document.createElement('table');
  coverTable.id = 'coverTable';
  const coverTbody = document.createElement('tbody');
  coverTable.appendChild(coverTbody);

  const creditsTable = document.createElement('table');
  creditsTable.id = 'creditsTable';
  const creditsTbody = document.createElement('tbody');
  creditsTable.appendChild(creditsTbody);

  let currentSection = 'cover';
  const rows = Array.from(originalTbody.children);
  console.log(`[splitTable] Total initial rows found in #biTable: ${rows.length}`);

  let coverRowCount = 0;
  let creditsRowCount = 0;
  let serviceRowCount = 0;

  rows.forEach((row, index) => {
    if (row.querySelector('.sb_pdf_credits_begin')) {
      console.log(`[splitTable] Row ${index}: Found .sb_pdf_credits_begin marker. Switching section to "credits".`);
      currentSection = 'credits';
    }

    if (currentSection === 'cover') {
      coverTbody.appendChild(row);
      coverRowCount++;
      if (row.querySelector('.sb_pdf_cover_end')) {
        console.log(`[splitTable] Row ${index}: Found .sb_pdf_cover_end marker. Switching section to "service".`);
        currentSection = 'service';
      }
    } else if (currentSection === 'credits') {
      creditsTbody.appendChild(row);
      creditsRowCount++;
      if (row.querySelector('.sb_pdf_credits_end')) {
        console.log(`[splitTable] Row ${index}: Found .sb_pdf_credits_end marker. Switching section to "service".`);
        currentSection = 'service';
      }
    } else if (currentSection === 'service') {
      originalTbody.appendChild(row);
      serviceRowCount++;
    }
  });

  console.log(`[splitTable] Sorting complete. Cover rows: ${coverRowCount}, Credits rows: ${creditsRowCount}, Service rows remaining: ${serviceRowCount}`);

  container.insertBefore(coverTable, originalTable);
  container.insertBefore(creditsTable, originalTable);
  console.log('[splitTable] Inserted #coverTable and #creditsTable into DOM before #biTable.');

  // Check if English content exists on the cover
  const hasRightCellCoverBegin = coverTable.querySelector('td.rightCell .sb_pdf_cover_begin') !== null;
  console.log(`[splitTable] Right cell check for .sb_pdf_cover_begin: ${hasRightCellCoverBegin}`);

  // If .sb_pdf_cover_begin is NOT in td.rightCell, it is Greek-only.
  const isGreekOnly = !hasRightCellCoverBegin;

  // Cover and credits show one language across the full page width:
  // - Greek-only service: remove the (empty) English cells, keep Greek
  // - Bilingual / English service: keep BOTH cells (each spanning the width),
  //   showing English; the G button switches them to Greek
  //   (see showCoverAndCreditsLanguage, called by hideAllRight/showAll/hideAllLeft)
  let removedCellsCount = 0;

  [coverTable, creditsTable].forEach(table => {
    if (!table) return;

    table.querySelectorAll('tr').forEach(tr => {
      const leftCell = tr.querySelector('td.leftCell');
      const rightCell = tr.querySelector('td.rightCell');

      if (isGreekOnly) {
        if (rightCell) {
          rightCell.remove();
          removedCellsCount++;
        }
        if (leftCell) leftCell.setAttribute('colspan', '2');
      } else {
        if (leftCell) leftCell.setAttribute('colspan', '2');
        if (rightCell) rightCell.setAttribute('colspan', '2');
      }
    });
  });

  if (!isGreekOnly) showCoverAndCreditsLanguage(languageView);

  console.log(`[splitTable] Mode: ${isGreekOnly ? 'Greek-only (removed ' + removedCellsCount + ' English cells)' : 'Bilingual/English: cover and credits keep both languages, showing ' + (languageView === 'gr' ? 'Greek' : 'English')}.`);

  console.log('[splitTable] Function completed successfully.');
}

// Add/replace this at the bottom of alwb.js
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', splitTable);
} else {
  // DOM is already ready
  splitTable();
}

// ==========================================
// THE NEW DCS (DRAFT): this site's look
// ==========================================
/**
 * This site has one look; the Original View is a separate website, which the
 * home page links to.
 *   - The pages ALWB makes for the original design lead to the new pages: the
 *     home page (dcs.html, servicesindex.html), a day's page (indexes/), the list
 *     of sacraments and services (booksindex.html).
 *   - The new look's styles in alwb.css apply to every page from the start.
 *     The daily service pages (/h/s/YYYY/MM/DD/...) and the pages of sacraments
 *     and other services (/h/b/..., except /h/b/sb/) also get startNewLookPage()
 *     at the end of this file, which rebuilds the menu bar (and, in the Build
 *     panels, css/dcs-new-look-panel.css).
 */
function isNewLookPage() {
  var isBook = /\/h\/b\/(?!sb\/)/i.test(window.location.pathname);
  return (isBook || getServiceCode() !== null) && !!document.querySelector('.agesMenu') &&
    // The parish view (opened from parish.html) has its own simple layout
    document.referrer.toLowerCase().indexOf('parish.html') === -1;
}

// The new page that takes the place of this one, or null
function getNewLookAddress() {
  var path = window.location.pathname;
  var day = path.match(/\/indexes\/(\d{4})(\d{2})(\d{2})\.html$/i);
  if (day) return new URL('day.html?date=' + day[1] + '-' + day[2] + '-' + day[3], document.baseURI).href;
  if (/\/(dcs|servicesindex)\.html$/i.test(path)) return new URL('index.html', document.baseURI).href;
  if (/\/booksindex\.html$/i.test(path)) return new URL('library.html', document.baseURI).href;
  return null;
}

(function startNewLook() {
  var root = document.documentElement;
  var newAddress = getNewLookAddress();
  if (newAddress) {
    root.style.visibility = 'hidden'; // no glimpse of the original page (alwb.css hides it from the start)
    try { window.top.location.replace(newAddress); } catch (error) { window.location.replace(newAddress); }
    return;
  }
  // The new styles in alwb.css apply from the start; alwb.css keeps the menu bar
  // hidden until html.dcs-ready, because startNewLookPage rebuilds it.
  if (!isNewLookPage()) { root.classList.add('dcs-ready'); return; }
  root.classList.add('new-look'); // a marker only: alwb.css no longer depends on it
  // Last in line, so the page and its menu bar are complete
  $(document).ready(function () {
    setTimeout(function () {
      try { startNewLookPage(); } finally { root.classList.add('dcs-ready'); } // the rebuilt bar may show
    }, 0);
  });
})();

/**
 * WEB APP (DRAFT): installing the DCS on a phone or computer, and using it without
 * internet. Everything is in js/lib/dcs-web-app.js (with the switch that turns it
 * off) and sw.js. Not inside a frame.
 */
if (window.self === window.top) {
  $(document).ready(function () {
    var script = document.createElement('script');
    script.src = 'js/lib/dcs-web-app.js'; // relative to the pages' <base href> (the dcs folder)
    document.head.appendChild(script);
  });
}

/**
 * THE NEW DCS LOOK - service pages, and the pages of sacraments and other
 * services (h/b/..., called "books" below) (DRAFT)
 * ----------------------------------------------------
 * TN's menu bar, index card and side panel, put on the service page ALWB
 * makes. Formerly js/lib/dcs-new-look.js. Run by startNewLook (above) once
 * the page and the other scripts have finished preparing it.
 *
 * Nothing here replaces a function of the DCS: the buttons of this bar use the
 * page's own links and functions (hideAllRight / showAll / hideAllLeft,
 * openBuildPanel, the Find box, the Quick Links). The service text, the
 * Service Builder and the PDF / Word exports are not changed.
 *
 * Remembered in the visitor's browser: the text size, and the choices made in
 * Settings (settings.html): language, day / night, fonts, reading surface,
 * page size and fonts of the PDF, home parish.
 *
 * The home page's buttons open this page with what to do in the address:
 *   ?pdf=1             PDF: makes the PDF of the service, in the chosen language
 *   ?build=1           Service Builder: opens the Build panel
 *   #epistle, #gospel  (Readings for the Day) goes to that reading
 */
function startNewLookPage() {
  'use strict';

  if (window.dcsNewLookStarted) return;
  window.dcsNewLookStarted = true;

  var root = document.documentElement;
  var bar = document.querySelector('.agesMenu');
  var content = document.querySelector('.content');
  if (!bar || !content) return;

  var SITE_KEY = 'dcs-new-ui'; // the new home page's settings: language, day / night
  var SIZE_KEY = 'dcsNewLook.size';
  var SIZES = [14, 16, 18, 20, 22, 24, 27, 30, 34, 38];

  // --- Small helpers ---

  function readSetting(key) {
    try { return localStorage.getItem(key); } catch (error) { return null; }
  }

  function saveSetting(key, value) {
    try { localStorage.setItem(key, value); } catch (error) { /* storage blocked: not remembered */ }
  }

  function siteSettings() {
    try { return JSON.parse(readSetting(SITE_KEY) || '{}') || {}; } catch (error) { return {}; }
  }

  function saveSiteSetting(name, value) {
    var settings = siteSettings();
    settings[name] = value;
    saveSetting(SITE_KEY, JSON.stringify(settings));
  }

  // What the home page's button asked for; then a clean address, so a reload or
  // a shared link shows the plain service
  var asked = (function () {
    var url = new URL(window.location.href);
    var request = { pdf: url.searchParams.get('pdf') === '1', build: url.searchParams.get('build') === '1' };
    if (url.searchParams.has('pdf') || url.searchParams.has('build') || url.searchParams.has('look')) {
      ['pdf', 'build', 'look'].forEach(function (name) { url.searchParams.delete(name); });
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    }
    return request;
  })();

  function make(tag, className, attributes) {
    var element = document.createElement(tag);
    if (className) element.className = className;
    Object.keys(attributes || {}).forEach(function (name) {
      element.setAttribute(name, attributes[name]);
    });
    return element;
  }

  function makeButton(className, title) {
    return make('button', 'nl-btn ' + className, { type: 'button', title: title, 'aria-label': title });
  }

  function icon(paths) {
    var holder = make('span', 'nl-icon', { 'aria-hidden': 'true' });
    holder.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"' +
      ' stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + paths + '</svg>';
    return holder;
  }

  var ICON_LIST = '<path d="M8 6h12M8 12h12M8 18h12"/><path d="M4 6h.01M4 12h.01M4 18h.01" stroke-width="3"/>';
  var ICON_FIND = '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>';
  var ICON_MOON = '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>';
  var ICON_SUN = '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>';

  // Languages of this page: 'GR-EN', 'GR' or 'EN' (from its <title>)
  var titleElement = document.querySelector('title');
  var languages = String((titleElement && titleElement.getAttribute('data-language')) || 'GR-EN').toUpperCase().split('-');
  var isBilingual = languages.length === 2;
  root.classList.toggle('nl-left-english', languages[0] !== 'GR');

  // The service's date, from its address: /h/s/2026/12/20/li/...
  var dateParts = window.location.pathname.match(/\/h\/s\/(\d{4})\/(\d{2})\/(\d{2})\//i);
  var serviceDate = dateParts ? new Date(+dateParts[1], +dateParts[2] - 1, +dateParts[3]) : null;

  // A sacrament or other service without a date: /h/b/eu/wedding/gr-en/index.html
  var bookMatch = window.location.pathname.match(/\/h\/b\/(.+)\/(?:gr-en|en|gr)\/(?:index\.html)?$/i);
  var bookPath = !serviceDate && bookMatch ? bookMatch[1] : null;

  // Text fonts and reading surface, as chosen in Settings. The same names are in
  // js/lib/dcs-new-site.js (FONTS); the files are listed in css/dcs-new-look-fonts.css.
  var FONTS = {
    literata: "'DCS Literata', Georgia, serif",
    sourceserif: "'DCS Source Serif', Georgia, serif",
    inter: "'DCS Inter', system-ui, sans-serif",
    atkinson: "'DCS Atkinson', system-ui, sans-serif",
    gentium: "'DCS Gentium', 'Gentium Plus', Georgia, serif",
    didot: "'DCS Didot', Georgia, serif",
    arimo: "'DCS Arimo', 'Liberation Sans', Arial, sans-serif"
  };
  function chosenFont(language) {
    var settings = siteSettings();
    return language === 'el' ? FONTS[settings.fontEl] || FONTS.gentium : FONTS[settings.fontEn] || FONTS.literata;
  }
  root.style.setProperty('--nl-face', chosenFont('en'));
  root.style.setProperty('--nl-face-el', chosenFont('el'));
  root.setAttribute('data-surface', siteSettings().surface || 'parchment');

  function dateText(locale, month) {
    return serviceDate.toLocaleDateString(locale, { weekday: 'long', year: 'numeric', month: month, day: 'numeric' });
  }


  /**
   * Runs a change that moves the text (size, language, a pane opening) and puts
   * the row the reader was at back in its place. keepRow() alone remembers the
   * row (the first one in view, or the one given) and returns the function that
   * restores it.
   */
  function keepRow(row) {
    if (row) return holdRow(row);
    var rows = document.querySelectorAll('#biTable tr');
    var edge = bar.getBoundingClientRect().bottom;
    if (window.pageYOffset < 5) return function () { /* at the top: stay there */ };
    for (var i = 0; i < rows.length; i++) {
      var box = rows[i].getBoundingClientRect();
      if (box.height > 0 && box.bottom > edge + 4) {
        return holdRow(rows[i]);
      }
    }
    return function () { /* past the end of the text */ };
  }

  function holdRow(row) {
    var top = row.getBoundingClientRect().top;
    return function () { window.scrollBy(0, row.getBoundingClientRect().top - top); };
  }

  function keepPlace(change, row) {
    var restore = keepRow(row);
    change();
    restore();
  }


  // --- 1. Only one drop-down open at a time; Escape or a click elsewhere closes it ---

  var closeOpenMenu = null;

  function menuOpened(close) {
    if (closeOpenMenu) closeOpenMenu();
    closeOpenMenu = close;
  }

  document.addEventListener('click', function (event) {
    if (closeOpenMenu && !event.target.closest('.nl-menu, .nl-drawer, .nl-opens')) {
      closeOpenMenu();
      closeOpenMenu = null;
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    if (closeOpenMenu) {
      var opener = bar.querySelector('.nl-opens[aria-expanded="true"]');
      closeOpenMenu();
      closeOpenMenu = null;
      if (opener) opener.focus(); // the keyboard goes back to where it was
    } else if (root.classList.contains('nl-search-open')) {
      toggleFind(false);
    }
  });


  // --- 2. Back to the day's list of services ---

  var backLink = null;
  if (serviceDate) {
    var fullDate = dateText('en-US', 'long');
    var dayLabel = fullDate.replace(/,? \d{4}$/, ''); // "Sunday, December 20"
    backLink = make('a', 'nl-back', {
      href: 'day.html?date=' + dateParts[1] + '-' + dateParts[2] + '-' + dateParts[3],
      title: 'All services of ' + fullDate,
      'aria-label': 'Back to the services of ' + fullDate,
      'data-label': dayLabel
    });
  } else if (bookPath) {
    var listLabel = 'Sacraments and Services';
    backLink = make('a', 'nl-back', {
      href: 'library.html?book=' + bookPath,
      title: listLabel,
      'aria-label': 'Back to ' + listLabel,
      'data-label': listLabel
    });
  }


  // --- 3. Service name, opening the index of its parts ---

  var quickLinks = document.getElementById('LoB');
  var titleButton = makeButton('nl-box nl-title-btn nl-opens', 'Index');
  var titleName = make('span', 'nl-name');
  var drawer = null;

  titleButton.appendChild(icon(ICON_LIST));
  titleButton.appendChild(titleName);
  titleButton.appendChild(make('span', 'nl-word', { 'data-label': '· Index' }));
  titleButton.appendChild(make('span', 'nl-caret', { 'aria-hidden': 'true' }));
  titleButton.disabled = !quickLinks;
  titleButton.setAttribute('aria-expanded', 'false');

  function setTitle(name) {
    titleName.setAttribute('data-label', name);
    titleButton.setAttribute('aria-label', quickLinks ? name + ', index of its parts' : name);
    titleButton.title = quickLinks ? 'Index: ' + name : name;
    // Settings (new home page) offers the way back to the last service opened
    saveSetting('dcs-last-service', JSON.stringify({
      url: window.location.pathname,
      title: name,
      date: dateParts ? dateParts.slice(1, 4).join('-') : ''
    }));
  }

  function closeDrawer() {
    if (drawer) drawer.parentNode.removeChild(drawer);
    drawer = null;
    titleButton.setAttribute('aria-expanded', 'false');
  }

  // Made when opened and removed when closed, so Find does not search it
  function openDrawer() {
    menuOpened(closeDrawer);
    drawer = make('div', 'nl-drawer', { role: 'group', 'aria-label': 'Index' });

    function addEntry(number, label, action) {
      var entry = make('button', '', { type: 'button' });
      var numberSpan = make('span', 'nl-num', { 'aria-hidden': 'true' });
      numberSpan.textContent = number;
      entry.appendChild(numberSpan);
      entry.appendChild(document.createTextNode(label));
      entry.addEventListener('click', function () {
        closeOpenMenu = null;
        closeDrawer();
        action();
      });
      drawer.appendChild(entry);
    }

    addEntry('↑', 'Top of the service', function () { scrollToTop(); });
    quickLinks.querySelectorAll('p.bookmarklink a').forEach(function (link, index) {
      addEntry(index + 1, link.textContent.trim(), function () { link.click(); });
    });

    bar.appendChild(drawer);
    titleButton.setAttribute('aria-expanded', 'true');
    drawer.querySelector('button').focus();
  }

  titleButton.addEventListener('click', function () {
    if (drawer) {
      closeOpenMenu = null;
      closeDrawer();
    } else {
      openDrawer();
    }
  });

  // A book's name, in both languages: the heading of its own text ("Funeral
  // Service"), with the lines that continue it ("to St. Barbara"). The <title>
  // of most of these pages is only a code.
  function bookNames() {
    var names = { en: '', el: '' };
    function headingOf(row, side) {
      var lines = row.querySelectorAll('td.' + side + ' :is(p.designation, p.titlezero, p.missaltitle, p.title, p.mixed)');
      for (var i = 0; i < lines.length; i++) {
        var text = lines[i].textContent.replace(/\s+/g, ' ').trim();
        if (/[A-Za-zΑ-Ωα-ω]/.test(text)) return text.replace(/[.:]$/, '');
      }
      return '';
    }
    var rows = document.querySelectorAll('#biTable tr');
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].querySelector('p.actor, p.dialog, p.dialogwithactor, p.hymn, p.reading, p.prayer, p.verse')) break;
      var en = headingOf(rows[i], 'rightCell');
      var el = headingOf(rows[i], 'leftCell');
      if ((!en && !el) || /^(Holy Week|Great Vespers)$/i.test(en)) continue; // a heading above the service's own
      if (!names.en && !names.el) {
        names = { en: en, el: el };
      } else if (/^(of|to)\b/i.test(en)) {
        names.en += ' ' + en;
        names.el += ' ' + el;
      } else {
        break;
      }
    }
    names.en = names.en || names.el || document.title;
    names.el = names.el || names.en;
    return names;
  }

  var serviceCode = getServiceCode();
  if (bookPath) {
    var names = bookNames();
    window.serviceNameFromIndex = names.en; // alwb.js prints it at the head of the PDF's and the Word file's pages
    setTitle(names.en);
  } else {
    setTitle('Service');
  }
  // The name the day's index page gives it (also used by the PDF header)
  if (!bookPath && typeof getServiceNameFromIndex === 'function') {
    getServiceNameFromIndex().then(function (name) {
      if (name) setTitle(name);
    });
  }


  // --- 4. Text size ---

  var textSize = parseInt(readSetting(SIZE_KEY), 10);
  if (SIZES.indexOf(textSize) === -1) textSize = window.innerWidth < 600 ? 16 : 20;

  function applySize() {
    root.style.setProperty('--nl-fs', textSize + 'px');
  }

  function changeSize(step) {
    var position = SIZES.indexOf(textSize) + step;
    if (position < 0 || position >= SIZES.length) return;
    textSize = SIZES[position];
    keepPlace(applySize);
    saveSetting(SIZE_KEY, textSize);
  }

  applySize();

  var sizes = make('div', 'nl-sizes', { role: 'group', 'aria-label': 'Text size' });
  [['A−', 'Smaller text', -1], ['A+', 'Larger text', 1]].forEach(function (size) {
    var button = makeButton('', size[1]);
    button.setAttribute('data-label', size[0]);
    button.addEventListener('click', function () { changeSize(size[2]); });
    sizes.appendChild(button);
  });

  // On phones: "Larger Text" / "Smaller Text" in the site menu. Capture phase:
  // used instead of the original view's own resizing.
  [['a.increaseFont', 1], ['a.decreaseFont', -1]].forEach(function (pair) {
    var link = bar.querySelector(pair[0]);
    if (!link) return;
    link.addEventListener('click', function (event) {
      event.preventDefault();
      event.stopPropagation();
      changeSize(pair[1]);
    }, true);
  });


  // --- 5. Find ---

  var findLabel = 'Find in this service';
  var findButton = makeButton('nl-find-btn', findLabel);
  findButton.appendChild(icon(ICON_FIND));
  findButton.setAttribute('aria-expanded', 'false');

  function toggleFind(open) {
    root.classList.toggle('nl-search-open', open);
    findButton.setAttribute('aria-expanded', String(open));
    var input = bar.querySelector('.vs-find-input');
    if (!input) return;
    if (open) {
      input.setAttribute('aria-label', findLabel);
      input.focus();
      input.select();
    } else {
      // Take the highlighting away again
      if (input.value) {
        input.value = '';
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
      findButton.focus();
    }
  }

  findButton.addEventListener('click', function () {
    toggleFind(!root.classList.contains('nl-search-open'));
  });


  // --- 6. Language: the page's own G / B / E links, in a menu ---

  var VIEWS = {
    gr: { name: 'Greek', short: 'ΕΛ' },
    both: { name: 'Greek-English', short: 'ΕΛ+EN' },
    en: { name: 'English', short: 'EN' }
  };
  var languageLabel = 'Language';
  var languageWrap = null;
  var viewLinks = Array.prototype.slice.call(bar.querySelectorAll('a.ages-view-btn'));
  var languageButton = null;

  function showCurrentView() {
    var active = bar.querySelector('a.ages-view-btn.active');
    var view = !isBilingual ? (languages[0] === 'GR' ? 'gr' : 'en')
      : active ? active.getAttribute('data-view') : 'both';
    ['gr', 'both', 'en'].forEach(function (name) {
      root.classList.toggle('nl-view-' + name, name === view);
    });
    viewLinks.forEach(function (link) {
      link.setAttribute('aria-checked', String(link === active));
    });
    if (!languageButton) return;
    languageButton.querySelector('.nl-long').setAttribute('data-label', VIEWS[view].name);
    languageButton.querySelector('.nl-short').setAttribute('data-label', VIEWS[view].short);
    languageButton.setAttribute('aria-label', languageLabel + ': ' + VIEWS[view].name);
  }

  if (isBilingual && viewLinks.length === 3) {
    languageWrap = make('div', 'nl-menuwrap');
    languageButton = makeButton('nl-box nl-lang-btn nl-opens', languageLabel);
    languageButton.setAttribute('aria-haspopup', 'menu');
    languageButton.setAttribute('aria-expanded', 'false');
    languageButton.appendChild(make('span', 'nl-lang-word', { 'data-label': languageLabel + ' ·' }));
    languageButton.appendChild(make('span', 'nl-long'));
    languageButton.appendChild(make('span', 'nl-short'));
    languageButton.appendChild(make('span', 'nl-caret', { 'aria-hidden': 'true' }));

    var languageMenu = make('div', 'nl-menu', { role: 'menu', 'aria-label': languageLabel, hidden: '' });
    // Before the page's own function changes the view: remember the reader's place
    var restoreRow = null;
    languageMenu.addEventListener('click', function () { restoreRow = keepRow(); }, true);
    // Keyboard: the arrow keys move through the menu
    languageMenu.addEventListener('keydown', function (event) {
      var step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      var place = viewLinks.indexOf(document.activeElement) + step;
      viewLinks[(place + viewLinks.length) % viewLinks.length].focus();
    });

    var closeLanguageMenu = function () {
      languageMenu.hidden = true;
      languageButton.setAttribute('aria-expanded', 'false');
    };

    languageButton.addEventListener('click', function () {
      if (!languageMenu.hidden) {
        closeOpenMenu = null;
        closeLanguageMenu();
        return;
      }
      menuOpened(closeLanguageMenu);
      languageMenu.hidden = false;
      languageButton.setAttribute('aria-expanded', 'true');
      (languageMenu.querySelector('.active') || languageMenu.firstChild).focus();
    });

    viewLinks.forEach(function (link) {
      // Moved, not copied: the link keeps what alwb.js attached to it
      link.textContent = '';
      link.setAttribute('data-label', VIEWS[link.getAttribute('data-view')].name);
      link.setAttribute('aria-label', VIEWS[link.getAttribute('data-view')].name);
      link.setAttribute('role', 'menuitemradio');
      link.addEventListener('click', function () {
        closeOpenMenu = null;
        closeLanguageMenu();
        languageButton.focus();
        // The original links work through a "javascript:" address, i.e. after this click
        setTimeout(function () {
          showCurrentView();
          if (restoreRow) restoreRow();
          restoreRow = null;
        }, 30);
        saveSiteSetting('lang', { gr: 'el', both: 'both', en: 'en' }[link.getAttribute('data-view')]);
      });
      languageMenu.appendChild(link);
      // The view can also change without this menu (e.g. a Build panel switch)
      new MutationObserver(showCurrentView).observe(link, { attributes: true, attributeFilter: ['class'] });
    });

    languageWrap.appendChild(languageButton);
    languageWrap.appendChild(languageMenu);
    bar.appendChild(languageWrap); // the original functions mark the links only where they are on the page

    // Open in the language chosen on the home page or in the last service, unless
    // "Switch to ..." in the Build panel has already set one
    if (languageView === 'both') {
      var chosenLanguage = siteSettings().lang;
      if (chosenLanguage === 'el') hideAllRight();
      else if (chosenLanguage === 'en') hideAllLeft();
    }
  }
  showCurrentView();


  // --- 7. Day / Night ---

  var themeButton = makeButton('nl-theme-btn', '');

  function applyTheme(theme) {
    var dark = theme === 'dark';
    root.setAttribute('data-theme', dark ? 'dark' : 'light');
    // The original night colors are not used with this look
    root.classList.remove('night-mode');
    themeButton.textContent = '';
    themeButton.appendChild(icon(dark ? ICON_SUN : ICON_MOON));
    themeButton.title = dark ? 'Day mode' : 'Night mode';
    themeButton.setAttribute('aria-label', themeButton.title);
    var frame = document.querySelector('#sb-build-panel iframe');
    if (frame) dressPanel(frame);
  }

  themeButton.addEventListener('click', function () {
    var theme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(theme);
    saveSiteSetting('theme', theme);
  });

  // 'light', 'dark', or 'auto' (the default): as the visitor's device is set
  function chosenTheme() {
    var theme = siteSettings().theme;
    if (theme === 'light' || theme === 'dark') return theme;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }


  // --- 8. Put the bar together, in reading order ---

  var menuLink = bar.querySelector('a[data-jqm-dropdown="#jqm-dropdown-pages"]');
  var topLink = bar.querySelector('a.topMode');
  // A book has no Build panel; here it gets the Print panel (PDF and Word) of the
  // services that need no customization
  if (bookPath && !bar.querySelector('.buildMode')) {
    var printLink = make('a', 'buildMode', { href: '#', title: 'Print as PDF or download for Word' });
    printLink.innerHTML = '<i class="fa ages-menu-link build-mode-icon"><span class="build-mode-label"></span></i>';
    printLink.querySelector('span').textContent = 'Print';
    printLink.addEventListener('click', function (event) {
      event.preventDefault();
      var panel = document.getElementById('sb-build-panel');
      if (panel && panel.style.display !== 'none') returnToService();
      else openBuildPanel(BUILD_PANEL_PAGES.export);
    });
    bar.appendChild(printLink);
  }
  var others = Array.prototype.filter.call(bar.children, function (element) {
    // Build / Print, and on ma2 pages the Preferences button
    return element.tagName === 'A' && element !== menuLink && element !== topLink && !element.classList.contains('ages-view-btn');
  });

  // Matins - Customizable (ma2): its Preferences button by name, and the PDF
  // button, which the original view has above the text
  var preferencesLink = bar.querySelector('a.prefMode');
  if (preferencesLink) {
    preferencesLink.classList.add('nl-pref-btn');
    preferencesLink.appendChild(icon('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.5"/><circle cx="8" cy="17" r="2.5"/>')); // phones: the icon only
    preferencesLink.title = 'Service preferences';
    preferencesLink.setAttribute('aria-label', preferencesLink.title);
    preferencesLink.setAttribute('data-label', 'Preferences');
    var pdfButton = makeButton('nl-box nl-pdf-btn', 'Print, or save as PDF');
    pdfButton.setAttribute('data-label', 'PDF');
    pdfButton.addEventListener('click', function () {
      $('.pref-panel').hide(); // only the text in view is exported
      performUnifiedExport('pdf');
    });
    others.push(pdfButton);
  }

  // "Build" over "Print": read aloud as two words
  var buildLink = bar.querySelector('a.buildMode');
  if (buildLink && buildLink.querySelector('.build-mode-line2')) buildLink.setAttribute('aria-label', 'Build / Print');

  var order = [backLink, titleButton, sizes, findButton, languageWrap]
    .concat(others, [themeButton, make('div', 'nl-grow'), topLink, menuLink])
    .filter(Boolean);
  order.reverse().forEach(function (element) { bar.insertBefore(element, bar.firstChild); });

  if (menuLink) {
    menuLink.title = 'Menu';
    menuLink.setAttribute('aria-label', menuLink.title);
  }
  if (topLink) topLink.setAttribute('aria-label', 'Scroll to top');

  // The site menu: to the pages of this look
  var menuList = bar.querySelector('#jqm-dropdown-pages > ul');
  function pointTo(oldPage, newPage, label) {
    var link = menuList && menuList.querySelector('a[href="' + oldPage + '"]');
    if (!link) return null;
    link.setAttribute('href', newPage);
    link.querySelector('i').textContent = ' ' + label;
    return link.parentNode;
  }
  function addItem(after, page, iconName, label) {
    if (!after) return null;
    var item = after.cloneNode(true);
    item.querySelector('a').setAttribute('href', page);
    item.querySelector('i').className = 'fa ' + iconName;
    item.querySelector('i').textContent = ' ' + label;
    after.parentNode.insertBefore(item, after.nextSibling);
    return item;
  }
  pointTo('servicesindex.html', 'index.html', 'Home and Calendar');
  var lastItem = pointTo('booksindex.html', 'library.html', 'Sacraments and Services');
  lastItem = addItem(lastItem, 'music.html', 'fa-music', 'Music');
  addItem(lastItem, 'settings.html', 'fa-cog', 'Settings');
  pointTo('about.html', 'about.html', 'About');
  // There is no Contact page: About has the contact and feedback links
  pointTo('contact.html', 'about.html', 'Contact');

  bar.setAttribute('role', 'navigation');
  bar.setAttribute('aria-label', 'Service');


  // --- 9. Index card and heading above the text ---

  var table = document.getElementById('biTable');
  var sourcesButton = null;

  if (table && table.querySelector('p.servicesourcestitle, p.servicesources')) {
    sourcesButton = make('button', 'nl-sources-btn', { type: 'button', 'aria-pressed': 'false' });
    sourcesButton.setAttribute('data-label', 'Books and sources');
    sourcesButton.setAttribute('aria-label', 'Show the books and sources of this service');
    sourcesButton.addEventListener('click', function () {
      var shown = root.classList.toggle('nl-show-sources');
      sourcesButton.setAttribute('aria-pressed', String(shown));
    });
  }

  // The address to hand on: this page, without anything of this visitor's
  function pageAddress() { return window.location.origin + window.location.pathname; }

  function showTip(message) {
    var tip = make('div', 'nl-tip', { role: 'status' });
    tip.textContent = message;
    document.body.appendChild(tip);
    setTimeout(function () { tip.parentNode.removeChild(tip); }, 2600);
  }

  function shareService() {
    var address = pageAddress();
    if (navigator.share) {
      navigator.share({ title: titleName.getAttribute('data-label'), url: address }).catch(function () { /* closed */ });
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(address).then(function () {
        showTip('The link has been copied.');
      }).catch(function () { window.prompt('The link of this service:', address); });
    } else {
      window.prompt('The link of this service:', address);
    }
  }

  // Large, for others to scan from the screen. Made in the browser: nothing is sent.
  function showQrCode(opener) {
    function show() {
      var code = window.qrcode(0, 'M');
      code.addData(pageAddress());
      code.make();
      var cover = make('div', 'nl-qr', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'QR code of this service' });
      var card = make('div', 'nl-qr-card');
      var name = make('p', 'nl-qr-name');
      name.textContent = titleName.getAttribute('data-label') + (serviceDate ? ' · ' + dateText('en-US', 'long') : '');
      var image = make('div', 'nl-qr-image', { role: 'img', 'aria-label': 'QR' });
      image.innerHTML = code.createSvgTag(4, 2).replace(/\s(width|height)="[^"]*"/g, '');
      var address = make('p', 'nl-qr-address');
      address.textContent = pageAddress();
      var close = make('button', 'nl-sources-btn', { type: 'button' });
      close.textContent = 'Close';
      [name, image, address, close].forEach(function (part) { card.appendChild(part); });
      cover.appendChild(card);

      function closeQr() {
        document.removeEventListener('keydown', onKey, true);
        cover.parentNode.removeChild(cover);
        opener.focus({ preventScroll: true });
      }
      function onKey(event) {
        if (event.key === 'Escape') { event.stopPropagation(); closeQr(); }
        if (event.key === 'Tab') { event.preventDefault(); close.focus(); } // its only control
      }
      document.addEventListener('keydown', onKey, true);
      close.addEventListener('click', closeQr);
      cover.addEventListener('click', function (event) { if (event.target === cover) closeQr(); });
      document.body.appendChild(cover);
      close.focus();
    }
    if (window.qrcode) { show(); return; }
    var script = make('script', '', { src: 'js/lib/qrcode.min.js' });
    script.onload = show;
    script.onerror = function () { showTip('The QR code could not be made.'); };
    document.head.appendChild(script);
  }

  var tools = make('div', 'nl-tools');
  if (sourcesButton) tools.appendChild(sourcesButton);
  [['QR code', '<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM20 14h1M14 20h1M18 18h3v3h-3z"/>', showQrCode],
    ['Share', '<path d="M12 15V3M8 7l4-4 4 4M5 12v8h14v-8"/>', shareService]
  ].forEach(function (tool) {
    var button = make('button', 'nl-sources-btn nl-tool', { type: 'button', title: tool[0], 'aria-label': tool[0] });
    button.appendChild(icon(tool[1]));
    button.addEventListener('click', function () { tool[2](button); });
    tools.appendChild(button);
  });

  if (quickLinks) {
    var cardTitle = quickLinks.querySelector('p.lobTitle');
    if (cardTitle) cardTitle.textContent = 'Index';
    quickLinks.insertBefore(tools, quickLinks.firstChild);
  }

  if (table && (serviceDate || bookPath)) {
    var heading = make('div', '', { id: 'nl-heading' });
    if (!quickLinks) {
      var sourcesRow = make('div', 'nl-sources-row');
      sourcesRow.appendChild(tools);
      heading.appendChild(sourcesRow);
    }
    [['GR', 'el', 'el-GR'], ['EN', 'en', 'en-US']].forEach(function (language) {
      if (serviceDate && (isBilingual || languages[0] === language[0])) {
        var date = make('div', 'nl-date', { lang: language[1] });
        date.textContent = dateText(language[2], 'long');
        // The commemoration, in the words of the service's own cover page
        var saints = coverCommemoration(language[0] === languages[0] ? 'leftCell' : 'rightCell');
        if (saints) {
          var saintsLine = make('div', 'nl-saints');
          saintsLine.textContent = saints;
          date.appendChild(saintsLine);
        }
        heading.appendChild(date);
      }
    });
    table.parentNode.insertBefore(heading, table);
  }

  // The line below "Menaion - ..." on the cover
  function coverCommemoration(side) {
    var lines = document.querySelectorAll('td.' + side + ' p.sb_cover4, td.' + side + ' p.sb_cover5');
    for (var i = 1; i < lines.length; i++) {
      if (lines[i].classList.contains('sb_cover4') && /Μηνα.ο|Menaion/i.test(lines[i - 1].textContent)) {
        return lines[i].textContent.replace(/\s+/g, ' ').trim();
      }
    }
    return '';
  }

  /**
   * Marks the headings of the text for the new look's rules in alwb.css (class names only):
   *   nl-title  the service's own title, before the first person's part
   *   nl-sec    section headings, i.e. p.mixed all in capitals
   *   nl-rule   the "_____" lines, which this look does not need
   * Run again after the Service Builder has swapped rows in.
   */
  var LETTERS = /[^\d\W]|[Ͱ-Ͽἀ-῿]/;

  function markHeadings() {
    if (!table) return;
    table.querySelectorAll('p.mixed').forEach(function (paragraph) {
      var text = paragraph.textContent.trim();
      if (/^_+$/.test(text)) {
        paragraph.classList.add('nl-rule');
      } else if (text.length > 3 && LETTERS.test(text) && text === text.toUpperCase()) {
        paragraph.classList.add('nl-sec');
      }
    });

    if (table.querySelector('p.nl-title')) return;
    var rows = table.querySelectorAll('tr');
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].querySelector('p.actor, p.dialog, p.dialogwithactor, p.hymn, p.reading, p.prayer, p.verse')) return;
      var headings = rows[i].querySelectorAll('p.mixed.nl-sec, p.mixed:has(> span.boldred), p.designation, p.titlezero, p.missaltitle');
      var written = Array.prototype.filter.call(headings, function (paragraph) { return LETTERS.test(paragraph.textContent); });
      if (written.length && rows[i].offsetHeight > 0) {
        written.forEach(function (paragraph) { paragraph.classList.add('nl-title'); });
        return;
      }
    }
  }

  markHeadings();
  if (table) {
    var markTimer = null;
    new MutationObserver(function () {
      clearTimeout(markTimer);
      markTimer = setTimeout(markHeadings, 100);
    }).observe(table, { childList: true, subtree: true });
  }


  // --- 10. Build panel beside the service ---

  // The panel is a page of its own in a frame: give it this look's stylesheet
  function dressPanel(frame) {
    var panelDocument = null;
    try { panelDocument = frame.contentDocument; } catch (error) { /* not ours */ }
    if (!panelDocument || !panelDocument.head || panelDocument.URL === 'about:blank') return;

    panelDocument.documentElement.classList.add('new-look');
    panelDocument.documentElement.setAttribute('data-theme', root.getAttribute('data-theme') || 'light');
    if (panelDocument.getElementById('nl-panel-styles')) return;

    function ready() { frame.classList.add('nl-ready'); }
    var styles = panelDocument.createElement('link');
    styles.id = 'nl-panel-styles';
    styles.rel = 'stylesheet';
    styles.onload = ready;
    styles.onerror = ready; // without it the panel still works, in its original view
    styles.href = new URL('css/dcs-new-look-panel.css', document.baseURI).href;
    panelDocument.head.appendChild(styles);
    setTimeout(ready, 3000);

    // The Word instructions fold away, so Apply and the exports can stay in view
    var tools = panelDocument.getElementById('section-export-tools');
    var help = tools ? tools.lastElementChild : null;
    if (help && help.querySelector('ol')) {
      var fold = panelDocument.createElement('details');
      fold.className = 'nl-word-help';
      var summary = panelDocument.createElement('summary');
      summary.textContent = 'About the Word download';
      fold.appendChild(summary);
      fold.appendChild(help);
      tools.parentNode.insertBefore(fold, tools);
    }
    offerPaper(panelDocument, tools);
    chooseHomeParish(frame);
  }

  // The page size of the PDF, beside the button that makes it (also in Settings)
  function offerPaper(panelDocument, tools) {
    var buttons = tools ? tools.querySelector('.toggle-group') : null;
    if (!buttons) return;
    var row = panelDocument.createElement('div');
    row.className = 'nl-paper';
    var label = panelDocument.createElement('label');
    label.textContent = 'PDF page';
    label.htmlFor = 'nl-paper';
    var select = panelDocument.createElement('select');
    select.id = 'nl-paper';
    Object.keys(PAPERS).forEach(function (key) {
      var option = panelDocument.createElement('option');
      option.value = key;
      option.textContent = PAPERS[key].name;
      select.appendChild(option);
    });
    select.value = chosenPaper();
    select.addEventListener('change', function () {
      saveSiteSetting('paper', select.value);
    });
    row.appendChild(label);
    row.appendChild(select);
    tools.insertBefore(row, buttons);
    // Not one of the service's options: the panel has nothing to apply for it
    var panelSettings = panelDocument.defaultView.SB_PANEL_SETTINGS; // sb-embed.js
    if (panelSettings) panelSettings.ignoreChoices = (panelSettings.ignoreChoices ? panelSettings.ignoreChoices + ', ' : '') + '#nl-paper';
  }

  // Home parish (Settings): the panel starts with it chosen, as if picked by hand.
  // The service changes only when the visitor applies the panel's choices.
  function chooseHomeParish(frame) {
    var settings = siteSettings();
    var panel = frame.contentWindow;
    var panelDocument = frame.contentDocument;
    var metropolis = panelDocument.getElementById('eparchy-select');
    var parish = panelDocument.getElementById('parish-select');
    if (!settings.parish || !settings.parishMetropolis || !metropolis || !parish) return;
    var tries = 0;
    (function whenReady() {
      if (!panel.sbReady) { // the parish lists are still loading
        if (tries++ < 120) setTimeout(whenReady, 250);
        return;
      }
      if (metropolis.value || parish.value) return; // something is chosen already
      metropolis.value = settings.parishMetropolis;
      metropolis.dispatchEvent(new panel.Event('change', { bubbles: true }));
      setTimeout(function () { // the parishes of that Metropolis are in the list now
        parish.value = settings.parish;
        if (parish.value === settings.parish) parish.dispatchEvent(new panel.Event('change', { bubbles: true }));
        panel.sbUpdateApplyButton(); // Apply is ready to be pressed
      }, 0);
    })();
  }

  function buildPanelChanged() {
    var panel = document.getElementById('sb-build-panel');
    var open = !!panel && panel.style.display !== 'none';
    if (open !== root.classList.contains('nl-build-open')) {
      keepPlace(function () {
        if (open) closeScore(); // both use the right side of the screen
        root.classList.toggle('nl-build-open', open);
      });
    }
    if (!panel) return;
    var frame = panel.querySelector('iframe');
    if (frame && !frame.dcsNewLook) {
      frame.dcsNewLook = true;
      frame.addEventListener('load', function () { dressPanel(frame); });
      if (frame.contentDocument && frame.contentDocument.readyState === 'complete') dressPanel(frame);
    }
  }

  // openBuildPanel adds the panel to the page; opening and closing set its display
  new MutationObserver(function () {
    var panel = document.getElementById('sb-build-panel');
    if (!panel || panel.dcsNewLook) return;
    panel.dcsNewLook = true;
    new MutationObserver(buildPanelChanged).observe(panel, { attributes: true, attributeFilter: ['style'] });
    buildPanelChanged();
  }).observe(document.body, { childList: true });

  var openPanel = document.getElementById('sb-build-panel');
  if (openPanel) { // already open, after "Switch to ..."
    openPanel.dcsNewLook = true;
    new MutationObserver(buildPanelChanged).observe(openPanel, { attributes: true, attributeFilter: ['style'] });
    buildPanelChanged();
  }


  // --- 11. Scores and recordings ---
  // The original view opens them in the frames of dcs.html. Here: a score opens
  // beside the text (below it on phones), a recording in a player at the foot.

  var ICON_FULL = '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>';
  var ICON_CLOSE = '<path d="M6 6l12 12M18 6L6 18"/>';
  var ICON_TAB = '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>';
  var LIVE_SITE = 'https://dcs.goarch.org';
  var scorePane = null;
  var player = null;
  var wakeLock = null; // keeps the screen on while a score is open

  // Scores and recordings are only on the live server: a test copy opens them there
  function musicAddress(href) {
    var url = new URL(href, document.baseURI);
    // A score linked as a plain PDF also opens in the DCS's viewer (phones show
    // only the first page of a PDF inside a page)
    if (/\.pdf$/i.test(url.pathname) && url.pathname.indexOf('/media/') === 0) {
      url = new URL('js/viewer/web/viewer.html?file=' + url.pathname, document.baseURI);
    }
    if (/(^|\.)dcs\.goarch\.org$/.test(window.location.hostname)) return url.href;
    if (url.pathname.indexOf('/media/') === 0) return LIVE_SITE + url.pathname;
    if (/\/js\/viewer\/web\/viewer\.html$/.test(url.pathname)) return LIVE_SITE + '/new/dcs/js/viewer/web/viewer.html' + url.search;
    return url.href;
  }

  // What is sung: the first words of the hymn after the music links, in the
  // same column; otherwise the service's name
  function hymnTitle(link) {
    var cell = link.closest('td');
    var row = link.closest('tr');
    var side = cell && cell.classList.contains('leftCell') ? 'leftCell' : 'rightCell';
    for (var i = 0; row && i < 6; i++) {
      if (i > 0 || !link.closest('.media-group')) {
        var line = row.querySelector('td.' + side + ' :is(p.hymn, p.chant, p.heirmos, p.hymnlinefirst, p.dialog, p.dialogwithactor, p.verse)');
        var words = line ? line.textContent.replace(/\s+/g, ' ').trim().split(' ') : [];
        if (words.join('').length > 1) return words.slice(0, 7).join(' ').replace(/[,;:·.]$/, '') + (words.length > 7 ? '…' : '');
      }
      row = row.nextElementSibling;
    }
    return titleName.getAttribute('data-label');
  }

  function closeScore() {
    if (!scorePane || !root.classList.contains('nl-score-open')) return;
    if (document.fullscreenElement === scorePane) document.exitFullscreen();
    root.classList.remove('nl-score-open', 'nl-score-full');
    scorePane.querySelector('iframe').src = 'about:blank';
    if (wakeLock) wakeLock.release();
    wakeLock = null;
  }

  function openScore(address, title, row) {
    if (!scorePane) {
      scorePane = make('aside', '', { id: 'nl-score', 'aria-label': 'Score' });
      var head = make('div', 'nl-score-head');
      head.appendChild(make('b', ''));

      var tabLink = make('a', 'nl-btn nl-score-tab', { target: '_blank', rel: 'noopener' });
      tabLink.title = 'Open in a new tab';
      tabLink.setAttribute('aria-label', tabLink.title);
      tabLink.appendChild(icon(ICON_TAB));
      head.appendChild(tabLink);

      var full = makeButton('', 'Full screen');
      full.appendChild(icon(ICON_FULL));
      full.addEventListener('click', function () {
        if (document.fullscreenElement) document.exitFullscreen();
        else if (scorePane.requestFullscreen) scorePane.requestFullscreen();
        else root.classList.toggle('nl-score-full'); // iPhone
      });
      head.appendChild(full);

      var close = makeButton('', 'Close the music');
      close.appendChild(icon(ICON_CLOSE));
      close.addEventListener('click', function () { keepPlace(closeScore); });
      head.appendChild(close);

      scorePane.appendChild(head);
      scorePane.appendChild(make('iframe', '', { allowfullscreen: '' }));
      document.body.appendChild(scorePane);
    }

    keepPlace(function () {
      closeBuildPanel(); // both use the right side; its choices are kept
      root.classList.add('nl-score-open');
    }, row);
    // Score below the text (phones): bring the hymn above it
    if (row && scorePane.getBoundingClientRect().left < 1 && row.getBoundingClientRect().top > window.innerHeight * 0.3) {
      window.scrollBy(0, row.getBoundingClientRect().top - bar.getBoundingClientRect().bottom - 8);
    }
    var frame = scorePane.querySelector('iframe');
    scorePane.querySelector('b').textContent = title;
    scorePane.querySelector('a.nl-score-tab').href = address;
    frame.title = title;
    frame.src = address;
    if (navigator.wakeLock && !wakeLock) {
      navigator.wakeLock.request('screen').then(function (lock) { wakeLock = lock; }).catch(function () { /* not allowed */ });
    }
  }

  function playRecording(address, title) {
    if (!player) {
      player = make('div', '', { id: 'nl-player', role: 'region', 'aria-label': 'Recording' });
      player.appendChild(make('b', ''));
      player.appendChild(make('audio', '', { controls: '', preload: 'none' }));
      var close = makeButton('', 'Close the recording');
      close.appendChild(icon(ICON_CLOSE));
      close.addEventListener('click', function () {
        player.querySelector('audio').pause();
        root.classList.remove('nl-player-open');
      });
      player.appendChild(close);
      var note = make('span', 'nl-player-note');
      note.textContent = 'Recordings and scores may not correspond.';
      player.appendChild(note);
      player.querySelector('audio').addEventListener('error', function () {
        note.textContent = 'This recording could not be played.';
      });
      player.querySelector('audio').addEventListener('playing', function () {
        note.textContent = 'Recordings and scores may not correspond.';
      });
      document.body.appendChild(player);
    }
    root.classList.add('nl-player-open');
    player.querySelector('b').textContent = title;
    root.style.setProperty('--nl-player-h', player.offsetHeight + 'px');
    var audio = player.querySelector('audio');
    audio.src = address;
    audio.play().catch(function () { /* the visitor presses play */ });
  }

  function openMusic(link, kind) {
    var people = link.querySelector('.mediaMenuItemPeople');
    var title = [hymnTitle(link), kind, people ? people.textContent.trim().replace(/\/$/, '') : ''].filter(Boolean).join(' · ');
    $(document).jqmdropdown('hide');
    if (/\.mp3$/i.test(link.pathname)) playRecording(musicAddress(link.href), title);
    else openScore(musicAddress(link.href), title, link.closest('tr'));
  }

  function musicKind(trigger) {
    if (trigger.querySelector('.fa-byznote')) return 'Byzantine';
    if (trigger.querySelector('.glyphicon-music')) return 'Staff';
    if (trigger.querySelector('.glyphicon-volume-up')) return 'Recording';
    return '';
  }

  // Capture phase: before the original view's own handling of these links
  content.addEventListener('click', function (event) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey) return; // a new tab, as asked
    var link = event.target.closest('a');
    if (!link) return;

    // Music button with a single choice: open it at once
    if (link.parentNode.classList.contains('media-group') && link.hasAttribute('data-jqm-dropdown')) {
      var choices = document.querySelectorAll(link.getAttribute('data-jqm-dropdown') + ' li a');
      if (choices.length !== 1) return;
      event.preventDefault();
      event.stopPropagation();
      openMusic(choices[0], musicKind(link));
      return;
    }

    var menu = link.closest('.alwb-media-dropdown-div');
    if (!menu) return;
    event.preventDefault();
    event.stopPropagation();
    var trigger = document.querySelector('a[data-jqm-dropdown="#' + menu.id + '"]');
    // A melody's own menu names the kind on the link itself: Staff, Byzantine, Audio
    openMusic(link, (trigger && musicKind(trigger)) || link.textContent.trim());
  }, true);


  // --- 12. After the last line: on to the next service of the day ---

  if (table && backLink) {
    var closing = make('nav', '', { id: 'nl-closing', 'aria-label': 'End of the service' });
    closing.appendChild(make('span', 'nl-cross', { 'aria-hidden': 'true', 'data-label': '✠' }));
    content.appendChild(closing);

    var addClosingLink = function (href, label) {
      var link = make('a', 'nl-closing-link', { href: href });
      link.setAttribute('data-label', label);
      link.setAttribute('aria-label', label);
      closing.insertBefore(link, closing.querySelector('.nl-all'));
      return link;
    };
    addClosingLink(backLink.getAttribute('href'), backLink.title).classList.add('nl-all');

    // The first of these that the day has. Codes 5 and 6: the alternative commemoration.
    var nextCodes = /^ma[56]$/.test(serviceCode) ? ['li6', 'li'] : /^ma\d?$/.test(serviceCode) ? ['li']
      : serviceCode === 'mo5' ? ['ma5', 'ma'] : serviceCode === 'mo' ? ['ma'] : [];
    var offerNext = function () {
      var nextCode = nextCodes.shift();
      if (!nextCode) return;
      var nextPage = 'h/s/' + dateParts.slice(1, 4).join('/') + '/' + nextCode + '/gr-en/index.html';
      bilingualServiceExists(nextPage).then(function (exists) {
        if (!exists) return offerNext();
        addClosingLink(nextPage, 'Proceed to ' +
          (/^li/.test(nextCode) ? 'the Divine Liturgy' : 'Matins') + ' ›');
      });
    };
    offerNext();
  }


  // --- 13. PDF: page size and fonts chosen in Settings; the home page's PDF button ---
  // The DCS's own export makes the PDF. Only when another page size or the
  // reader's own fonts are chosen are a few style rules added after its own.

  // zoom: the size of the text against the Letter page, with both languages and with one
  var PAPERS = {
    letter: { name: 'Letter · 8.5 × 11' },
    lbook: { name: 'Letter booklet · 5.5 × 8.5', size: '5.5in 8.5in', sides: '0.5in', zoom: [0.8, 0.9], columns: 1 },
    lgbook: { name: 'Legal booklet · 7 × 8.5', size: '7in 8.5in', sides: '0.55in', zoom: [0.9, 0.9], columns: 2 }
  };

  function chosenPaper() {
    var paper = siteSettings().paper;
    return PAPERS[paper] ? paper : 'letter';
  }

  function printStyles(isSingleColumn) {
    var paper = PAPERS[chosenPaper()];
    var styles = '';
    if (paper.size) {
      var margins = 'margin: 0.75in ' + paper.sides + ' 0.8in;';
      styles += '@page { size: ' + paper.size + '; ' + margins + ' }' +
        '@page coverPage { ' + margins + ' } @page creditsPage { ' + margins + ' }' +
        '@page servicePage:right { @bottom-left { font-size: 6.5pt; } } @page servicePage:left { @bottom-right { font-size: 6.5pt; } }' +
        '.dcs-export-container { zoom: ' + paper.zoom[isSingleColumn ? 1 : 0] + '; }' +
        (isSingleColumn ? '.export-section-service.newspaper-flow { column-count: ' + paper.columns + ' !important; column-gap: 20pt; }' : '');
    }
    if (siteSettings().printFonts === 'own') {
      var leftFont = chosenFont(languages[0] === 'GR' ? 'el' : 'en');
      styles += '.dcs-export-container, .dcs-export-container * { font-family: ' + chosenFont('en') + ' !important; }' +
        '.dcs-export-container .leftCell, .dcs-export-container .leftCell * { font-family: ' + leftFont + ' !important; }';
    }
    return styles;
  }

  // The new look's own class names stay out of the Word and PDF files: they are as in the Original View
  function removeLookClasses(element) {
    element.querySelectorAll('[class*="nl-"]').forEach(function (item) {
      Array.from(item.classList).forEach(function (name) {
        if (name.indexOf('nl-') === 0) item.classList.remove(name);
      });
    });
  }

  var exportWord = window.generateWordFile; // alwb.js
  window.generateWordFile = function (element) {
    removeLookClasses(element);
    return exportWord.apply(this, arguments);
  };

  var exportPdf = window.generatePDFFile; // alwb.js
  window.generatePDFFile = function (element, filename, isSingleColumn, displayTitle) {
    removeLookClasses(element);
    var styles = printStyles(isSingleColumn);
    if (!styles) return exportPdf.apply(this, arguments);

    var printWindow = null;
    var openWindow = window.open;
    window.open = function () {
      printWindow = openWindow.apply(window, arguments);
      return printWindow;
    };
    try {
      exportPdf.apply(this, arguments);
    } finally {
      window.open = openWindow;
    }
    if (!printWindow) return; // blocked by the browser
    var page = printWindow.document;
    var rules = page.createElement('style');
    rules.textContent = styles;
    if (siteSettings().printFonts === 'own') {
      var fontList = page.createElement('link');
      fontList.rel = 'stylesheet';
      fontList.href = new URL('css/dcs-new-look-fonts.css', document.baseURI).href;
      page.head.appendChild(fontList);
      // Print only when the fonts have arrived
      var print = printWindow.print;
      printWindow.print = function () {
        page.fonts.ready.then(function () { print.call(printWindow); });
      };
    }
    page.head.appendChild(rules);
  };

  var pdfBox = null;

  function showPdfBox(message, buttonLabel) {
    if (!pdfBox) {
      pdfBox = make('div', 'nl-pdf-box', { role: 'status' });
      document.body.appendChild(pdfBox);
    }
    pdfBox.textContent = '';
    var text = make('span', '');
    text.textContent = message;
    pdfBox.appendChild(text);
    if (!buttonLabel) return;
    var again = makeButton('nl-box', buttonLabel);
    again.textContent = buttonLabel;
    again.addEventListener('click', function () { performUnifiedExport('pdf'); }); // as the Build panel's PDF button
    pdfBox.appendChild(again);
    var close = makeButton('nl-box', 'Close');
    close.textContent = close.title;
    close.addEventListener('click', function () { pdfBox.parentNode.removeChild(pdfBox); pdfBox = null; });
    pdfBox.appendChild(close);
  }

  /**
   * The DCS's own PDF export (performUnifiedExport: cover, credits, headers),
   * unchanged. It opens a window, which browsers block when no button of this
   * page was pressed; so here its page goes into a hidden frame and prints from
   * there. iPhones and iPads cannot print a frame: they get the button.
   */
  async function makeRequestedPdf() {
    var isAppleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    if (isAppleMobile) {
      showPdfBox('The service is ready.', 'Make the PDF');
      return;
    }
    showPdfBox('Preparing the PDF…');
    try { await matinsOrdinaryReady; } catch (error) { /* the page is exported as it is */ }

    var frame = make('iframe', '', { title: 'PDF of this service', 'aria-hidden': 'true', tabindex: '-1' });
    frame.style.cssText = 'position: fixed; left: -10000px; top: 0; width: 900px; height: 1100px; border: 0;';
    document.body.appendChild(frame);

    var openWindow = window.open;
    window.open = function () { return frame.contentWindow; };
    try {
      await performUnifiedExport('pdf');
      showPdfBox('In the print window, choose “Save as PDF”, or your printer.',
        'Open it again');
    } catch (error) {
      console.error('[new look] PDF:', error);
      showPdfBox('The PDF could not be prepared.', 'Try again');
    } finally {
      window.open = openWindow;
    }
  }

  function goToReading(name) {
    if (!table) return;
    var heading = Array.prototype.find.call(table.querySelectorAll('td.rightCell p.designation'), function (paragraph) {
      return new RegExp('^The ' + name + '\\b', 'i').test(paragraph.textContent.trim());
    });
    var row = heading && heading.closest('tr');
    if (row) window.scrollTo(0, row.getBoundingClientRect().top + window.pageYOffset - bar.offsetHeight - 10);
  }

  function doWhatWasAsked() {
    var buildButton = bar.querySelector('a.buildMode');
    if (asked.pdf) makeRequestedPdf();
    else if (asked.build && buildButton) buildButton.click();
    else if (/^#(epistle|gospel)$/i.test(window.location.hash)) goToReading(window.location.hash.slice(1));
  }


  // --- 14. Finish ---

  applyTheme(chosenTheme());

  function measureBar() {
    root.style.setProperty('--nl-bar-h', bar.offsetHeight + 'px');
    var notice = document.getElementById('build-mode-notice');
    if (notice && notice.placeNotice) notice.placeNotice();
  }
  measureBar();
  if (window.ResizeObserver) new ResizeObserver(measureBar).observe(bar);
  else window.addEventListener('resize', measureBar);

  root.classList.add('nl-built');
  setTimeout(doWhatWasAsked, 0);
}
