var CHART4_TOKENS = [
  "--chart-1",
  "--chart-2",
  "--chart-3",
  "--chart-4",
  "--chart-5",
  "--chart-6",
];

DT.charts.chart4 = function (data) {
  var series = data.top5.map(function (name, i) {
    var points = data.yearlyViews
      .filter(function (r) {
        return r.year !== null && r.values[name] !== null;
      })
      .map(function (r) {
        return {
          year: r.year,
          value: r.values[name],
          series: name,
        };
      });

    return {
      name: name,
      color: "var(" + CHART4_TOKENS[i % CHART4_TOKENS.length] + ")",
      points: points,
    };
  });

  var allPoints = d3.merge(
    series.map(function (s) {
      return s.points;
    })
  );

  var yearExtent = d3.extent(data.yearlyViews, function (r) {
    return r.year;
  });

  var maxValue = d3.max(allPoints, function (d) {
    return d.value;
  });

  var peak = allPoints.reduce(function (a, b) {
    return b.value > a.value ? b : a;
  }, allPoints[0]);

  var fmt = d3.format("~s");

  var chart = DT.makeChart(
    "chart4",
    "Line chart of average views per year for the top " +
      series.length +
      " channels, from " +
      yearExtent[0] +
      " to " +
      yearExtent[1] +
      ". The highest value is " +
      peak.series +
      " in " +
      peak.year +
      " at " +
      fmt(peak.value) +
      " views.",
    {
      height: 360,
      margin: { left: 64, right: 24, top: 12 },
    }
  );

  var x = d3
    .scaleLinear()
    .domain([yearExtent[0] - 0.5, yearExtent[1] + 0.5])
    .range([0, chart.width]);

  var zx = x;

  var y = d3
    .scaleLinear()
    .domain([0, maxValue * 1.1])
    .nice()
    .range([chart.height, 0]);

  chart.g
    .append("rect")
    .attr("width", chart.width)
    .attr("height", chart.height)
    .attr("fill", "transparent");

  chart.g
    .append("defs")
    .append("clipPath")
    .attr("id", "clip-chart4")
    .append("rect")
    .attr("width", chart.width)
    .attr("height", chart.height);

  chart.g
    .append("g")
    .attr("class", "grid")
    .call(d3.axisLeft(y).ticks(8).tickSize(-chart.width).tickFormat(""))
    .call(function (g) {
      g.select(".domain").remove();
    });

  var xAxisG = chart.g
    .append("g")
    .attr("class", "x-axis")
    .attr("transform", "translate(0," + chart.height + ")");

  function drawXAxis() {
    var d = zx.domain();

    var ticks = d3
      .range(yearExtent[0], yearExtent[1] + 1)
      .filter(function (yr) {
        return yr >= d[0] && yr <= d[1];
      });

    xAxisG.call(
      d3.axisBottom(zx).tickValues(ticks).tickFormat(d3.format("d"))
    );
  }

  drawXAxis();

  chart.g
    .append("g")
    .attr("class", "y-axis")
    .call(d3.axisLeft(y).ticks(8).tickFormat(fmt));

  DT.axisTitles(chart, "Year", "Average views");

  var line = d3
    .line()
    .x(function (d) {
      return zx(d.year);
    })
    .y(function (d) {
      return y(d.value);
    })
    .curve(d3.curveMonotoneX);

  var plot = chart.g
    .append("g")
    .attr("clip-path", "url(#clip-chart4)");

  var groups = {};
  var drawDuration = DT.config.duration * 2;

  series.forEach(function (s, i) {
    var g = plot
      .append("g")
      .attr("class", "series series-" + i);

    groups[s.name] = g;

    var path = g
      .append("path")
      .datum(s.points)
      .attr("class", "line")
      .attr("fill", "none")
      .style("stroke", s.color)
      .attr("stroke-width", 2.5)
      .attr("d", line);

    var length = path.node().getTotalLength();

    path
      .attr("stroke-dasharray", length + " " + length)
      .attr("stroke-dashoffset", length)
      .transition()
      .delay(i * 150)
      .duration(drawDuration)
      .ease(DT.config.ease)
      .attr("stroke-dashoffset", 0)
      .on("end", function () {
        d3.select(this)
          .attr("stroke-dasharray", null)
          .attr("stroke-dashoffset", null);
      });

    g.selectAll(".line-dot")
      .data(s.points, function (d) {
        return d.year;
      })
      .join("circle")
      .attr("class", "line-dot")
      .attr("cx", function (d) {
        return zx(d.year);
      })
      .attr("cy", function (d) {
        return y(d.value);
      })
      .attr("r", 0)
      .style("fill", s.color)
      .on("mousemove", function (event, d) {
        DT.tooltip.show(
          event,
          "<strong>" +
            d.series +
            " · " +
            d.year +
            "</strong>" +
            d3.format(",")(d.value) +
            " avg views"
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

  var ready = false;

  setTimeout(function () {
    ready = true;
  }, drawDuration + series.length * 150 + 100);

  function zoomed(event) {
    zx = event.transform.rescaleX(x);

    drawXAxis();

    plot.selectAll(".line").attr("d", line);

    plot.selectAll(".line-dot").attr("cx", function (d) {
      return zx(d.year);
    });
  }

  var zoom = d3
    .zoom()
    .scaleExtent([1, 6])
    .extent([
      [0, 0],
      [chart.width, chart.height],
    ])
    .translateExtent([
      [0, 0],
      [chart.width, chart.height],
    ])
    .filter(function (event) {
      if (!ready) return false;
      if (event.target.closest && event.target.closest(".legend")) {
        return false;
      }
      return event.type === "wheel";
    })
    .on("zoom", zoomed);

  chart.g.call(zoom).on("dblclick", function (event) {
    if (!ready) return;

    if (event.target.closest && event.target.closest(".legend")) {
      return;
    }

    chart.g
      .transition()
      .duration(400)
      .call(zoom.transform, d3.zoomIdentity);
  });

  var hidden = {};

  var legend = d3
    .select("#chart4-controls")
    .attr("class", "legend legend-row")
    .attr("role", "group")
    .attr("aria-label", "Show or hide channels");

  legend.selectAll("*").remove();

  series.forEach(function (s) {
    var btn = legend
      .append("button")
      .attr("type", "button")
      .attr("class", "legend-btn")
      .attr("aria-pressed", "true")
      .style("--c", s.color);

    btn.append("span").attr("class", "dot");

    btn.append("span").text(s.name);

    btn.on("click", function () {
      hidden[s.name] = !hidden[s.name];

      groups[s.name]
        .transition()
        .duration(250)
        .style("opacity", hidden[s.name] ? 0 : 1);

      groups[s.name].style(
        "pointer-events",
        hidden[s.name] ? "none" : null
      );

      btn.attr("aria-pressed", String(!hidden[s.name]));
    });
  });
};