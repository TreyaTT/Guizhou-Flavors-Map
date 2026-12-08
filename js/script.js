/* 黔味地图 · JavaScript 部分
   写法沿用课堂：var、if、for、函数、isNaN/parseInt、prompt/confirm/alert、
   document.getElementById().innerHTML / .style、内联事件与 setTimeout。
   Canvas 部分用 getContext、渐变、arc 裁剪、fillText、drawImage 和 setInterval。 */

/* ---------- 1. 讲义里的时钟例子：setTimeout ---------- */
function checkTime(t) {
  if (t < 10) {
    t = "0" + t;
  }
  return t;
}

function clockTime() {
  var clock = document.getElementById("displayTime");
  if (!clock) {
    return;
  }
  var now = new Date();
  var h = checkTime(now.getHours());
  var m = checkTime(now.getMinutes());
  var s = checkTime(now.getSeconds());
  clock.innerHTML = h + ":" + m + ":" + s;
  setTimeout("clockTime()", 1000);
}

/* ---------- 2. 消息框：prompt / alert ---------- */
function showWelcome() {
  var name = prompt("同学，你怎么称呼？", "同学");
  if (name === null || name === "") {
    alert("没关系，先逛逛这桌黔味吧！ / No problem, take a look around this Guizhou feast!");
  } else {
    alert("欢迎你，" + name + "！今天想吃酸一点还是辣一点？ / Welcome, " + name + "! Sour or spicy today?");
  }
}

/* ---------- 3. 表单：价格联动与校验（order.html 使用） ---------- */
function updatePrice() {
  var priceSelect = document.getElementById("dishSelect");
  var qtyInput = document.getElementById("quantity");
  if (!priceSelect || !qtyInput) {
    return;
  }
  var price = parseInt(priceSelect.value);
  var qty = parseInt(qtyInput.value);
  if (isNaN(price)) {
    price = 0;
  }
  if (isNaN(qty)) {
    qty = 0;
  }
  document.getElementById("unitPrice").innerHTML = price;
  document.getElementById("totalPrice").innerHTML = price * qty;
}

function validate() {
  var name = document.getElementById("customerName").value;
  var phone = document.getElementById("phone").value;
  var dish = document.getElementById("dishSelect").value;
  var qty = document.getElementById("quantity").value;
  var msg = document.getElementById("formMsg");

  msg.style.color = "red";

  if (name === null || name === "") {
    msg.innerHTML = "请先填写姓名！<span class=\"en\">Please enter your name.</span>";
    return false;
  }
  if (phone.length !== 11 || isNaN(phone)) {
    msg.innerHTML = "手机号必须是 11 位数字！<span class=\"en\">Phone must be 11 digits.</span>";
    return false;
  }
  if (dish === "0") {
    msg.innerHTML = "请先选一道菜！<span class=\"en\">Please choose a dish.</span>";
    return false;
  }
  if (isNaN(qty) || parseInt(qty) < 1 || parseInt(qty) > 20) {
    msg.innerHTML = "数量必须是 1 到 20 之间的数字！<span class=\"en\">Quantity must be a number from 1 to 20.</span>";
    return false;
  }

  var total = parseInt(dish) * parseInt(qty);
  var ok = confirm("一共 " + total + " 元，确认下单吗？ / Total " + total + " yuan. Place order?");
  if (!ok) {
    msg.innerHTML = "已取消下单，可以再改改。<span class=\"en\">Order cancelled. Feel free to change it.</span>";
    msg.style.color = "gray";
    return false;
  }

  var dishText = $("#dishSelect option:selected").text();
  var parts = dishText.split(" / ");
  var dishZh = parts[0];
  var dishEn = parts[1] || dishZh;
  if ($("#orderList li:first").text().indexOf("还没有下单") === 0) {
    $("#orderList").empty();
  }
  var item = $("<li></li>");
  item.append(document.createTextNode(
    name + " 点了 " + dishZh + " × " + qty + "，合计 " + total + " 元。"
  ));
  item.append($("<span></span>").addClass("en").text(
    name + " ordered " + dishEn + " x " + qty + ", total " + total + " yuan."
  ));
  $("#orderList").append(item);
  msg.innerHTML = "下单成功！这道菜马上安排。<span class=\"en\">Order placed! Your dish is on its way.</span>";
  msg.style.color = "green";
  return false;
}

function clearOrder() {
  var yes = confirm("确定清空表单吗？");
  if (yes) {
    document.orderForm.reset();
    $("#orderList").empty();
    $("#orderList").append("<li>还没有下单，先点一份试试。<span class=\"en\">No order yet — try one dish.</span></li>");
    updatePrice();
    document.getElementById("formMsg").innerHTML = "表单已清空。<span class=\"en\">Form cleared.</span>";
    document.getElementById("formMsg").style.color = "gray";
  }
}

/* ---------- 4. Canvas：圆形美食图自动旋转 + 换一道菜 ----------
   只旋转圆形里的图片；方框背景和下方菜名保持不动。 */
var dishes = [
  { name: "酸汤牛肉", note: "红酸汤 · 木姜子 · 鲜牛肉", img: "images/suantang-beef.jpg" },
  { name: "酸汤鱼", note: "米汤酸汤 · 鲜鱼 · 时蔬", img: "images/suantang-fish.jpg" },
  { name: "辣子鸡", note: "糍粑辣椒 · 干香 · 下饭", img: "images/guizhou-laziji.jpg" },
  { name: "贵州烙锅", note: "平底铁锅 · 五花肉 · 蘸水", img: "images/laoguo.jpg" },
  { name: "丝娃娃", note: "薄面皮 · 十二种蔬菜丝", img: "images/siwawa.jpg" },
  { name: "恋爱豆腐果", note: "烤豆腐 · 折耳根蘸水", img: "images/grilled-tofu.jpg" },
  { name: "炸洋芋", note: "洋芋粑 · 糊辣椒 · 街头小吃", img: "images/fried-potatoes.jpg" },
  { name: "豆花面", note: "嫩豆花 · 糊辣椒蘸水", img: "images/douhuamian.jpg" },
  { name: "都匀小吃粉", note: "肉臊 · 脆哨 · 酸萝卜", img: "images/duyun-noodles.jpg" },
  { name: "安顺清炖牛肉粉", note: "牛骨清汤 · 大片牛肉", img: "images/anshun-beef-noodles.jpg" },
  { name: "水城羊肉粉", note: "羊汤 · 油辣椒 · 花椒", img: "images/shuicheng-lamb-noodles.jpg" },
  { name: "遵义羊肉粉", note: "浓汤 · 酸粉 · 蒜苗", img: "images/zunyi-lamb-soup.jpg" }
];

var canvas;
var ctx;
var bgImage;
var currentDish = 0;
var angle = 0;
/* 画布内部按逻辑坐标绘制，再由 CSS 放大到浏览器宽度，保证图片清晰 */
var LOGICAL_W = 560;
var LOGICAL_H = 380;

function initCanvas() {
  canvas = document.getElementById("foodCanvas");
  if (!canvas) {
    return;
  }
  ctx = canvas.getContext("2d");
  ctx.setTransform(canvas.width / LOGICAL_W, 0, 0, canvas.height / LOGICAL_H, 0, 0);

  /* 贵州主题动画插画背景：梯田、喀斯特山峰与侗寨风雨桥 */
  bgImage = new Image();
  bgImage.onload = function () {
    drawCanvas();
  };
  bgImage.src = "images/guizhou-anime-bg.png";

  for (var i = 0; i < dishes.length; i++) {
    var img = new Image();
    img.onload = function () {
      drawCanvas();
    };
    img.src = dishes[i].img;
    dishes[i].image = img;
  }

  setInterval(function () {
    angle += 0.012;
    drawCanvas();
  }, 40);
}

function drawCanvas() {
  var w = LOGICAL_W;
  var h = LOGICAL_H;
  var cx = w / 2;
  var cy = 160;
  var radius = 125;

  ctx.clearRect(0, 0, w, h);

  /* 背景：贵州主题插画；未加载完成时保留原来的暖黄渐变作为兜底 */
  if (bgImage && bgImage.complete && bgImage.naturalWidth) {
    ctx.drawImage(bgImage, 0, 0, w, h);
    var veil = ctx.createRadialGradient(cx, cy, 40, cx, cy, 360);
    veil.addColorStop(0, "rgba(255, 248, 224, 0.42)");
    veil.addColorStop(1, "rgba(255, 248, 224, 0.16)");
    ctx.fillStyle = veil;
    ctx.fillRect(0, 0, w, h);
  } else {
    var bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#fff3d6");
    bg.addColorStop(1, "#f7c98b");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
  }

  var dish = dishes[currentDish];

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.clip();
  if (dish.image && dish.image.complete) {
    var iw = dish.image.naturalWidth;
    var ih = dish.image.naturalHeight;
    var side = Math.min(iw, ih);
    var sx = (iw - side) / 2;
    var sy = (ih - side) / 2;
    ctx.drawImage(dish.image, sx, sy, side, side, -radius, -radius, radius * 2, radius * 2);
  }
  ctx.restore();

  ctx.beginPath();
  ctx.arc(cx, cy, radius + 3, 0, Math.PI * 2);
  ctx.strokeStyle = "#8b1a1a";
  ctx.lineWidth = 8;
  ctx.stroke();

  /* 菜名区域柔和透光，保证文字在插画背景上清晰但不突兀 */
  var textGlow = ctx.createRadialGradient(cx, 340, 10, cx, 340, 215);
  textGlow.addColorStop(0, "rgba(255, 248, 224, 0.78)");
  textGlow.addColorStop(1, "rgba(255, 248, 224, 0)");
  ctx.fillStyle = textGlow;
  ctx.fillRect(cx - 225, 285, 450, 100);

  ctx.textAlign = "center";
  ctx.font = "bold 30px Microsoft YaHei";
  ctx.fillStyle = "#8b1a1a";
  ctx.fillText(dish.name, cx, 330);
  ctx.font = "15px Microsoft YaHei";
  ctx.fillStyle = "#6b5544";
  ctx.fillText(dish.note, cx, 358);
  ctx.textAlign = "left";
}

function changeDish() {
  currentDish = (currentDish + 1) % dishes.length;
  drawCanvas();
  var note = document.getElementById("canvasNote");
  if (note) {
    note.innerHTML = "当前菜品：" + dishes[currentDish].name + " ｜ 圆形图片由 setInterval 持续旋转";
  }
}

/* ---------- 5. 一城一味：点地图圆点，换一座城的味道 ---------- */
var regions = {
  zunyi: {
    city: "遵义", cityEn: "Zunyi",
    dish: "豆花面与羊肉粉", dishEn: "Tofu noodles & lamb noodles",
    img: "images/douhuamian.jpg", alt: "遵义豆花面实拍",
    desc: "嫩豆花盖在手工宽面上，蘸水用糊辣椒和折耳根；羊肉粉则汤浓肉烂，是遵义人一天的开头。",
    descEn: "Silken tofu tops handmade broad noodles with a charred-chili dip, while lamb noodles come with a rich broth and tender meat — both are how a day starts in Zunyi."
  },
  anshun: {
    city: "安顺", cityEn: "Anshun",
    dish: "清炖牛肉粉", dishEn: "Anshun beef noodle soup",
    img: "images/anshun-beef-noodles.jpg", alt: "安顺清炖牛肉粉实拍",
    desc: "牛骨清汤慢炖，牛肉切大片，米粉滑而不烂。撒上香菜和糊辣椒，鲜得很安静。",
    descEn: "Beef bone broth simmered slow, thick slices of beef and slippery rice noodles, finished with coriander and charred chili — a quietly fresh bowl."
  },
  liupanshui: {
    city: "六盘水", cityEn: "Liupanshui",
    dish: "水城羊肉粉", dishEn: "Shuicheng lamb noodles",
    img: "images/shuicheng-lamb-noodles.jpg", alt: "水城羊肉粉实拍",
    desc: "羊汤熬到发白，铺上薄切羊肉，再来一大勺油辣椒和花椒，冬天吃最舒服。",
    descEn: "Lamb broth simmered until milky white, topped with thin lamb slices, chili oil and Sichuan pepper — pure comfort in winter."
  },
  duyun: {
    city: "都匀", cityEn: "Duyun",
    dish: "都匀小吃粉", dishEn: "Duyun rice noodles",
    img: "images/duyun-noodles.jpg", alt: "都匀小吃粉实拍",
    desc: "街头的早点，米粉配肉臊、脆哨和酸萝卜，汤头清亮，辣度自己加，一碗下肚整天有劲。",
    descEn: "A street breakfast of rice noodles with minced meat, crispy pork bits and pickled radish in a clear broth. Add chili to taste; one bowl powers the whole day."
  },
  qiandongnan: {
    city: "黔东南", cityEn: "Qiandongnan",
    dish: "红酸汤牛肉", dishEn: "Sour soup beef",
    img: "images/suantang-beef.jpg", alt: "酸汤牛肉实拍",
    desc: "米汤自然发酵出红酸汤，煮沸后下牛肉片、木姜子和时蔬。苗寨侗寨的长桌宴上，它总是头一道热菜。",
    descEn: "Red sour soup fermented from rice water, boiled with sliced beef, litsea cubeba and seasonal vegetables. On Miao and Dong long-table feasts, it is always the first hot dish."
  }
};

function showRegion(key) {
  var r = regions[key];
  var card = document.getElementById("regionCard");
  if (!r || !card) {
    return;
  }
  var keys = ["zunyi", "anshun", "liupanshui", "duyun", "qiandongnan"];
  $(".map-dot").each(function (i) {
    if (keys[i] === key) {
      $(this).addClass("active");
    } else {
      $(this).removeClass("active");
    }
  });
  $("#regionCard").fadeOut(160, function () {
    card.innerHTML =
      "<h3>" + r.city + "<span class=\"en\">" + r.cityEn + "</span></h3>" +
      "<p class=\"region-dish\">" + r.dish + "<span class=\"en\">" + r.dishEn + "</span></p>" +
      "<img src=\"" + r.img + "\" alt=\"" + r.alt + "\">" +
      "<p class=\"region-desc\">" + r.desc + "<span class=\"en\">" + r.descEn + "</span></p>";
    $("#regionCard").fadeIn(280).animate({ paddingLeft: "24px" }, 180).animate({ paddingLeft: "18px" }, 180);
  });
}

/* ---------- 6. jQuery：文档就绪、筛选、特效 ---------- */
$(document).ready(function () {
  initCanvas();

  $(".filter-btn").click(function () {
    var cat = $(this).attr("data-cat");
    $(".filter-btn").removeClass("active");
    $(this).addClass("active");

    if (cat === "all") {
      $(".dish-card").slideDown(250).fadeIn(250);
    } else {
      $(".dish-card").each(function () {
        if ($(this).attr("data-cat") === cat) {
          $(this).slideDown(250).fadeIn(250);
        } else {
          $(this).slideUp(200).fadeOut(200);
        }
      });
    }
  });

  $("#expandAll").click(function () {
    $("details").attr("open", "open");
  });

  $("#collapseAll").click(function () {
    $("details").removeAttr("open");
  });

  $(".dish-card").hover(
    function () {
      $(this).animate({ opacity: "0.82" }, 220);
    },
    function () {
      $(this).animate({ opacity: "1" }, 220);
    }
  );

  $(".hero-title").mouseenter(function () {
    $(this).css("color", "#d94f2b").animate({ paddingLeft: "16px" }, 300);
  }).mouseleave(function () {
    $(this).css("color", "#8b1a1a").animate({ paddingLeft: "0px" }, 300);
  });

  /* 图鉴页：随机翻一道菜，先全部显示再高亮 */
  $("#surpriseDish").click(function () {
    var cards = $(".dish-card");
    if (cards.length === 0) {
      return;
    }
    $(".filter-btn").removeClass("active");
    $(".filter-btn[data-cat=\"all\"]").addClass("active");
    cards.slideDown(200).fadeIn(200);

    var i = Math.floor(Math.random() * cards.length);
    var card = cards.eq(i);
    var zh = card.find("h3").clone().children().remove().end().text().trim();
    var en = card.find("h3 .en").text().trim();
    card.delay(220).fadeOut(120).fadeIn(260)
      .animate({ opacity: "0.65" }, 160)
      .animate({ opacity: "1" }, 220);
    card.find("details").attr("open", "open");
    $("#surpriseMsg").html(
      "今天翻到的这一道：<strong>" + zh + "</strong><span class=\"en\">Today's pick: " + en + "</span>"
    );
  });
});
