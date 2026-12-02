/* chart6.js – Bar chart: YouTube channels by category for a selected country.
   The country dropdown lives in #chart6-controls. */

DT.charts.chart6 = function (data) {
  var area = d3.select("#chart6-area");
  var controls = d3.select("#chart6-controls");
  var W = area.node().clientWidth || 540;
  var H = 360;
  var margin = { top: 20, right: 20, bottom: 110, left: 60 };
  var innerW = W - margin.left - margin.right;
  var innerH = H - margin.top - margin.bottom;

  var svg = area
    .append("svg")
    .attr("viewBox", [0, 0, W, H])
    .attr("width", "100%")
    .attr("height", "100%")
    .attr(
      "aria-label",
      "Bar chart showing YouTube channel counts by category for the selected country",
    );

  var g = svg
    .append("g")
    .attr("transform", "translate(" + margin.left + "," + margin.top + ")");

  /* ── Country dropdown (sorted by most channels first) ── */
  var countries = DT.countBy(data.channels, "country").map(function (d) {
    return d.key;
  });

  /* Wrap in select-wrap so the arrow icon works (components.css) */
  var wrap = controls.append("div").attr("class", "select-wrap");

  var selectEl = wrap
    .append("select")
    .attr("class", "select")
    .attr("aria-label", "Select a country");

  selectEl
    .selectAll("option")
    .data(countries)
    .join("option")
    .attr("value", function (d) {
      return d;
    })
    .text(function (d) {
      return DT.countryName(d);
    });

  /* Chevron icon (Material Icons already loaded in index.html) */
  wrap
    .append("span")
    .attr("class", "material-icons")
    .attr("aria-hidden", "true")
    .text("expand_more");

  /* Default to IN — matches initial title in index.html */
  var defaultCountry = countries.indexOf("IN") !== -1 ? "IN" : countries[0];
  selectEl.property("value", defaultCountry);

  /* ── Scales (domain set on each update) ── */
  var xScale = d3.scaleBand().range([0, innerW]).padding(0.3);
  var yScale = d3.scaleLinear().range([innerH, 0]);

  /* ── Axis groups ── */
  var xAxisG = g.append("g").attr("transform", "translate(0," + innerH + ")");
  var yAxisG = g.append("g");

  /* ── Gridlines ── */
  var gridG = g.insert("g", ":first-child").attr("class", "grid");

  /* ── Axis titles ── */
  svg
    .append("text")
    .attr("class", "axis-title")
    .attr("x", margin.left + innerW / 2)
    .attr("y", H - 8)
    .attr("text-anchor", "middle")
    .text("Category");

  svg
    .append("text")
    .attr("class", "axis-title")
    .attr("transform", "rotate(-90)")
    .attr("x", -(margin.top + innerH / 2))
    .attr("y", 16)
    .attr("text-anchor", "middle")
    .text("Number of channels");

  /* ── Bar group ── */
  var barsG = g.append("g");

  /* ── Draw / update ── */
  function update(countryCode, animate) {
    var dur = animate ? DT.config.duration : 0;

    var filtered = data.channels.filter(function (d) {
      return d.country === countryCode;
    });
    var byCategory = DT.countBy(filtered, "category");

    /* Update heading */
    d3.select("#chart6-title").text(
      "YouTube channels by category: " + countryCode,
    );

    /* Update scales */
    xScale.domain(
      byCategory.map(function (d) {
        return d.key;
      }),
    );
    yScale
      .domain([
        0,
        d3.max(byCategory, function (d) {
          return d.value;
        }) || 1,
      ])
      .nice();

    /* Update axes */
    xAxisG
      .transition()
      .duration(dur)
      .call(d3.axisBottom(xScale))
      .selectAll("text")
      .attr("class", "tick-label")
      .attr("text-anchor", "end")
      .attr("dx", "-0.5em")
      .attr("dy", "0.3em")
      .attr("transform", "rotate(-40)");

    yAxisG
      .transition()
      .duration(dur)
      .call(
        d3
          .axisLeft(yScale)
          .ticks(5)
          .tickFormat(function (d) {
            return Math.round(d);
          }),
      )
      .selectAll("text")
      .attr("class", "tick-label");

    /* Horizontal gridlines */
    gridG
      .transition()
      .duration(dur)
      .call(d3.axisLeft(yScale).ticks(5).tickSize(-innerW).tickFormat(""))
      .call(function (g) {
        g.select(".domain").remove();
      })
      .selectAll("line")
      .attr("class", "grid-line");

    /* ── Bars: keyed enter / update / exit ── */
    var rects = barsG.selectAll("rect.bar").data(byCategory, function (d) {
      return d.key;
    });

    /* Enter: start collapsed at the bottom */
    var entered = rects
      .enter()
      .append("rect")
      .attr("class", "bar")
      .attr("x", function (d) {
        return xScale(d.key);
      })
      .attr("width", xScale.bandwidth())
      .attr("y", innerH)
      .attr("height", 0)
      .attr("fill", DT.color(1))
      .on("mouseover mousemove", function (event, d) {
        DT.tooltip.show(
          event,
          "<strong>" +
            d.key +
            "</strong><br>" +
            d.value +
            " channel" +
            (d.value !== 1 ? "s" : ""),
        );
      })
      .on("mouseout", function () {
        DT.tooltip.hide();
      });

    /* Merge and transition to final position */
    entered
      .merge(rects)
      .transition()
      .duration(dur)
      .ease(DT.config.ease)
      .attr("x", function (d) {
        return xScale(d.key);
      })
      .attr("width", xScale.bandwidth())
      .attr("y", function (d) {
        return yScale(d.value);
      })
      .attr("height", function (d) {
        return innerH - yScale(d.value);
      });

    /* Exit: collapse bars that no longer exist */
    rects
      .exit()
      .transition()
      .duration(dur / 2)
      .attr("y", innerH)
      .attr("height", 0)
      .remove();
  }

  /* ── Initial draw ── */
  update(defaultCountry, true);

  /* ── Dropdown change ── */
  selectEl.on("change", function () {
    update(this.value, true);
  });
};
