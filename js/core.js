/* Shared settings and helpers for every chart. Use these so all charts match.*/
var DT = window.DT || {};
DT.charts = DT.charts || {};

/* Shared settings */
DT.config = {
  width: 420,
  height: 300,
  margin: { top: 24, right: 20, bottom: 56, left: 64 },
  duration: 750,
  ease: d3.easeCubicOut,
};

/* Colours from the pattern library */
DT.token = function (name) {
  return getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
};

DT.color = function (n) {
  return DT.token("--chart-" + n);
};

DT.series = function () {
  return [1, 2, 3, 4, 5, 6].map(DT.color);
};

DT.makeChart = function (id, ariaLabel, options) {
  options = options || {};
  var cfg = Object.assign({}, DT.config, options);
  var m = Object.assign({}, DT.config.margin, options.margin || {});

  var area = d3.select("#" + id + "-area");
  area.selectAll("*").remove();

  // Match the card's width & height keeps a steady proportion
  var realWidth = Math.round(area.node().clientWidth);
  if (realWidth > 0 && !options.width) {
    cfg.width = Math.max(300, realWidth);
    if (!options.height) {
      cfg.height = Math.max(260, Math.min(400, Math.round(cfg.width * 0.7)));
    }
  }

  var svg = area
    .append("svg")
    .attr("viewBox", "0 0 " + cfg.width + " " + cfg.height)
    .attr("preserveAspectRatio", "xMidYMid meet")
    .attr("role", "img")
    .attr("aria-label", ariaLabel)
    .style("width", "100%")
    .style("height", "auto");

  var g = svg
    .append("g")
    .attr("transform", "translate(" + m.left + "," + m.top + ")");

  return {
    svg: svg,
    g: g,
    margin: m,
    width: cfg.width - m.left - m.right,
    height: cfg.height - m.top - m.bottom,
  };
};

/* Adds both axis titles using the pattern library class */
DT.axisTitles = function (chart, xTitle, yTitle) {
  var m = chart.margin;

  if (xTitle) {
    chart.g
      .append("text")
      .attr("class", "axis-title")
      .attr("x", chart.width / 2)
      .attr("y", chart.height + m.bottom - 10)
      .attr("text-anchor", "middle")
      .text(xTitle);
  }

  if (yTitle) {
    chart.g
      .append("text")
      .attr("class", "axis-title")
      .attr("transform", "rotate(-90)")
      .attr("x", -chart.height / 2)
      .attr("y", -m.left + 16)
      .attr("text-anchor", "middle")
      .text(yTitle);
  }
};

/* Light horizontal gridlines behind the data */
DT.gridlines = function (chart, yScale, ticks) {
  chart.g
    .append("g")
    .attr("class", "grid")
    .call(
      d3
        .axisLeft(yScale)
        .ticks(ticks || 5)
        .tickSize(-chart.width)
        .tickFormat(""),
    )
    .call(function (g) {
      g.select(".domain").remove();
    })
    .selectAll("line")
    .attr("class", "grid-line");
};

/* Tooltip */
DT.tooltip = {
  el: function () {
    return d3.select("#tooltip");
  },

  show: function (event, html) {
    this.el()
      .html(html)
      .style("display", "block")
      .style("left", event.clientX + 14 + "px")
      .style("top", event.clientY - 14 + "px");
  },

  hide: function () {
    this.el().style("display", "none");
  },
};

/* Number formats */
DT.fmt = {
  short: function (n) {
    return d3.format(".3~s")(n).replace("G", "B");
  },
  whole: d3.format(","),
  money: d3.format("$,.0f"),
};

/* replaces a Chart*/
DT.message = function (id, text) {
  d3.select("#" + id + "-area")
    .html("")
    .append("p")
    .attr("class", "chart-message")
    .text(text);
};
