/* chart1.js – Donut chart: share of top channels by category */

DT.charts.chart1 = function (data) {
  var area = d3.select("#chart1-area");
  var W = area.node().clientWidth || 500;
  var H = 300;
  var margin = { top: 20, right: 185, bottom: 20, left: 20 };
  var innerW = W - margin.left - margin.right;
  var innerH = H - margin.top - margin.bottom;
  var radius = Math.min(innerW, innerH) / 2;
  var cx = margin.left + innerW / 2;
  var cy = margin.top + innerH / 2;

  var svg = area
    .append("svg")
    .attr("viewBox", [0, 0, W, H])
    .attr("width", "100%")
    .attr("height", "100%")
    .attr(
      "aria-label",
      "Donut chart showing the share of top YouTube channels by category",
    );

  /* ── Data ── */
  var byCategory = DT.countBy(data.channels, "category");
  var otherTotal = d3.sum(byCategory.slice(5), function (d) {
    return d.value;
  });
  byCategory = byCategory
    .slice(0, 5)
    .concat([{ key: "Other", value: otherTotal }]);
  var total = data.channels.length;

  /* ── Colour scale — chart series tokens from variables.css ── */
  var palette = [
    "var(--chart-1)",
    "var(--chart-2)",
    "var(--chart-3)",
    "var(--chart-4)",
    "var(--chart-5)",
    "var(--chart-6)",
  ];

  var colorScale = d3
    .scaleOrdinal()
    .domain(
      byCategory.map(function (d) {
        return d.key;
      }),
    )
    .range(palette);

  /* ── Arc generators ── */
  var arc = d3
    .arc()
    .innerRadius(radius * 0.55)
    .outerRadius(radius);
  var arcOver = d3
    .arc()
    .innerRadius(radius * 0.55)
    .outerRadius(radius * 1.06);
  var pie = d3
    .pie()
    .value(function (d) {
      return d.value;
    })
    .sort(null);

  /* ── Slices ── */
  var gDonut = svg
    .append("g")
    .attr("transform", "translate(" + cx + "," + cy + ")");

  var slices = gDonut
    .selectAll("path")
    .data(pie(byCategory))
    .join("path")
    .style("fill", function (d) {
      return colorScale(d.data.key);
    })
    .style("stroke", "var(--color-surface)")
    .style("stroke-width", 2)
    .on("mouseover mousemove", function (event, d) {
      d3.select(this).attr("d", arcOver);
      var pct = Math.round((d.data.value / total) * 100);
      DT.tooltip.show(
        event,
        "<strong>" +
          d.data.key +
          "</strong><br>" +
          d.data.value +
          " channels\u2002(" +
          pct +
          "%)",
      );
    })
    .on("mouseout", function () {
      d3.select(this).attr("d", arc);
      DT.tooltip.hide();
    });

  /* ── Animate from zero ── */
  slices
    .transition()
    .duration(DT.config.duration)
    .ease(DT.config.ease)
    .attrTween("d", function (d) {
      var interp = d3.interpolate({ startAngle: 0, endAngle: 0 }, d);
      return function (t) {
        return arc(interp(t));
      };
    });

  /* ── Centre label ── */
  gDonut
    .append("text")
    .attr("class", "tick-label")
    .attr("text-anchor", "middle")
    .attr("dy", "-0.4em")
    .style("font-size", "var(--fs-xs)")
    .text("Total");

  gDonut
    .append("text")
    .attr("text-anchor", "middle")
    .attr("dy", "1.1em")
    .style("font-family", "var(--font-display)")
    .style("font-size", "var(--fs-h4)")
    .style("fill", "var(--color-text)")
    .text(total);

  /* ── Legend ── */
  var legendX = cx + radius + 20;
  var legendStartY = cy - (byCategory.length * 22) / 2;
  var legendG = svg.append("g");

  byCategory.forEach(function (d, i) {
    var row = legendG
      .append("g")
      .attr(
        "transform",
        "translate(" + legendX + "," + (legendStartY + i * 22) + ")",
      );

    row
      .append("rect")
      .attr("width", 13)
      .attr("height", 13)
      .attr("rx", 2)
      .style("fill", colorScale(d.key));

    row
      .append("text")
      .attr("x", 19)
      .attr("y", 11)
      .attr("class", "tick-label")
      .text(d.key + "\u2002(" + d.value + ")");
  });
};
