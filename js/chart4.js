// chart4.js: Monthly Views Trend (Billions), interactive legend + wheel zoom
DT.charts.chart4 = function (data) {
  var months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];

  // Values and colors from the sheet (Sunburst, Tangerine, Graphite)
  var series = [
    { name: "Music",     color: "#FFBD59", values: [32, 30, 33, 35, 38, 40, 43, 42, 39, 37, 38, 41] },
    { name: "Gaming",    color: "#C98A00", values: [25, 27, 29, 28, 31, 34, 36, 37, 33, 30, 32, 35] },
    { name: "Education", color: "#FFD98A", values: [12, 13, 14, 13, 15, 16, 17, 16, 15, 14, 16, 18] },
  ];

  // Each point keeps its month index (i) because the x scale is numeric
  series.forEach(function (s) {
    s.points = s.values.map(function (v, i) {
      return { i: i, month: months[i], value: v, series: s.name };
    });
  });

  var chart = DT.makeChart(
    "chart4",
    "Line chart of monthly views in billions for Music, Gaming and Education. " +
      "Music is highest every month, peaking in July at 43 billion. " +
      "Scroll to zoom, double-click to reset, click the legend to hide or show a line.",
    {
      height: 360,
      margin: { left: 56, right: 120, top: 12 },
    },
  );

  // Scales: x is linear over month indices so zoom can rescale it
  var x = d3.scaleLinear().domain([-0.5, 11.5]).range([0, chart.width]);
  var zx = x; // the current (zoomed) x scale
  var y = d3.scaleLinear().domain([0, 50]).range([chart.height, 0]);

  // Clip path: keeps lines and dots inside the plot while zoomed
  chart.g
    .append("defs")
    .append("clipPath")
    .attr("id", "clip-chart4")
    .append("rect")
    .attr("width", chart.width)
    .attr("height", chart.height);

  // Horizontal gridlines
  chart.g
    .append("g")
    .attr("class", "grid")
    .call(d3.axisLeft(y).ticks(10).tickSize(-chart.width).tickFormat(""))
    .call(function (g) {
      g.select(".domain").remove();
    });

  // Axes
  var xAxisG = chart.g
    .append("g")
    .attr("class", "x-axis")
    .attr("transform", "translate(0," + chart.height + ")");

  function drawXAxis() {
    var d = zx.domain();
    var ticks = d3.range(0, 12).filter(function (i) {
      return i >= d[0] && i <= d[1];
    });
    xAxisG.call(
      d3
        .axisBottom(zx)
        .tickValues(ticks)
        .tickFormat(function (i) {
          return months[i];
        }),
    );
  }
  drawXAxis();

  chart.g
    .append("g")
    .attr("class", "y-axis")
    .call(d3.axisLeft(y).ticks(10).tickFormat(d3.format("d")));

  DT.axisTitles(chart, "Month", "Views (B)");

  // Line generator reads zx, so reassigning zx on zoom redraws correctly
  var line = d3
    .line()
    .x(function (d) {
      return zx(d.i);
    })
    .y(function (d) {
      return y(d.value);
    })
    .curve(d3.curveMonotoneX);

  // Everything that zooms lives inside one clipped group
  var plot = chart.g.append("g").attr("clip-path", "url(#clip-chart4)");

  // One group per series (line + dots) so the legend can hide it as a unit
  var groups = {};

  series.forEach(function (s, i) {
    var g = plot.append("g").attr("class", "series series-" + i);
    groups[s.name] = g;

    var path = g
      .append("path")
      .datum(s.points)
      .attr("class", "line")
      .attr("fill", "none")
      .attr("stroke", s.color)
      .attr("stroke-width", 2.5)
      .attr("d", line);

    var length = path.node().getTotalLength();

    path
      .attr("stroke-dasharray", length + " " + length)
      .attr("stroke-dashoffset", length)
      .transition()
      .delay(i * 150)
      .duration(DT.config.duration * 2)
      .ease(DT.config.ease)
      .attr("stroke-dashoffset", 0)
      .on("end", function () {
        // Remove the dash trick, or the line breaks when zoomed
        d3.select(this)
          .attr("stroke-dasharray", null)
          .attr("stroke-dashoffset", null);
      });

    g.selectAll(".dot")
      .data(s.points, function (d) {
        return d.month;
      })
      .join("circle")
      .attr("class", "dot")
      .attr("cx", function (d) {
        return zx(d.i);
      })
      .attr("cy", function (d) {
        return y(d.value);
      })
      .attr("r", 0)
      .attr("fill", s.color)
      .on("mousemove", function (event, d) {
        DT.tooltip.show(
          event,
          "<strong>" + d.series + " · " + d.month + "</strong>" + d.value + "B views",
        );
      })
      .on("mouseleave", function () {
        DT.tooltip.hide();
      })
      .transition()
      .delay(function (d, j) {
        return DT.config.duration + i * 150 + j * 30;
      })
      .duration(300)
      .attr("r", 4);
  });

  // Zoom: wheel only (no drag-to-pan), double-click resets
  function zoomed(event) {
    zx = event.transform.rescaleX(x);
    drawXAxis();
    plot.selectAll(".line").attr("d", line);
    plot.selectAll(".dot").attr("cx", function (d) {
      return zx(d.i);
    });
  }

  var zoom = d3
    .zoom()
    .scaleExtent([1, 6])
    .extent([[0, 0], [chart.width, chart.height]])
    .translateExtent([[0, 0], [chart.width, chart.height]])
    .filter(function (event) {
      // Ignore the legend; allow only the wheel
      if (event.target.closest && event.target.closest(".legend")) return false;
      return event.type === "wheel";
    })
    .on("zoom", zoomed);

  chart.g.call(zoom).on("dblclick", function (event) {
    if (event.target.closest && event.target.closest(".legend")) return;
    chart.g.transition().duration(400).call(zoom.transform, d3.zoomIdentity);
  });

  // Interactive legend: click an entry to hide or show that line
  var hidden = {};

  var legend = chart.g
    .append("g")
    .attr("class", "legend")
    .attr("transform", "translate(" + (chart.width + 16) + ",0)");

  series.forEach(function (s, i) {
    var row = legend
      .append("g")
      .attr("class", "legend-item")
      .attr("transform", "translate(0," + i * 24 + ")")
      .style("cursor", "pointer")
      .on("click", function () {
        hidden[s.name] = !hidden[s.name];

        groups[s.name]
          .transition()
          .duration(250)
          .style("opacity", hidden[s.name] ? 0 : 1);

        // A hidden series must not show tooltips
        groups[s.name].style("pointer-events", hidden[s.name] ? "none" : "all");

        row.transition().duration(250).style("opacity", hidden[s.name] ? 0.35 : 1);
      });

    // Invisible hit area so the whole row is clickable
    row
      .append("rect")
      .attr("x", 0)
      .attr("y", -11)
      .attr("width", 100)
      .attr("height", 22)
      .attr("fill", "transparent");

    row
      .append("line")
      .attr("x1", 0)
      .attr("x2", 22)
      .attr("y1", 0)
      .attr("y2", 0)
      .attr("stroke", s.color)
      .attr("stroke-width", 2.5);

    row
      .append("text")
      .attr("x", 28)
      .attr("dy", "0.35em")
      .text(s.name);
  });
};