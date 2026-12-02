// chart5.js: Uploads by Category & Quarter (horizontal bars, grouped / stacked)
DT.charts.chart5 = function (data) {
  var quarters = ["Q1", "Q2", "Q3", "Q4"];
  var mode = "grouped";

  // Values read from the image
  var rows = [
    { category: "Music",     values: [80, 95, 110, 130] },
    { category: "Gaming",    values: [60, 70, 85, 100] },
    { category: "Education", values: [40, 45, 50, 60] },
    { category: "Comedy",    values: [55, 60, 70, 80] },
  ];

  rows.forEach(function (r) {
    r.total = d3.sum(r.values);
  });

  var colors = ["#FFBD59", "#E07B2A", "#A8500F", "#FFD98A"];
  var groupHeight = 90;

  var chart = DT.makeChart(
    "chart5",
    "Horizontal bar chart of uploads by category and quarter, switchable " +
      "between grouped and stacked. Music has the most uploads.",
    {
      height: rows.length * groupHeight + 40,
      margin: { left: 100, right: 80, top: 12 },
    },
  );

  // Radio buttons, inserted above the chart's <svg>
  var svgNode = chart.g.node().ownerSVGElement;
  var controls = d3
    .select(svgNode.parentNode)
    .insert("div", function () {
      return svgNode;
    })
    .attr("class", "chart-controls")
    .style("display", "flex")
    .style("gap", "16px")
    .style("margin-bottom", "8px");

  [
    { value: "grouped", label: "Grouped" },
    { value: "stacked", label: "Stacked" },
  ].forEach(function (o) {
    var label = controls
      .append("label")
      .style("cursor", "pointer")
      .style("display", "flex")
      .style("align-items", "center")
      .style("gap", "6px");

    label
      .append("input")
      .attr("type", "radio")
      .attr("name", "chart5-mode")
      .attr("value", o.value)
      .property("checked", o.value === mode)
      .on("change", function () {
        mode = o.value;
        update(true);
      });

    label.append("span").text(o.label);
  });

  // Outer scale: one band per category (vertical position)
  var y0 = d3
    .scaleBand()
    .domain(
      rows.map(function (d) {
        return d.category;
      }),
    )
    .range([0, chart.height])
    .paddingInner(0.25);

  // Inner scale: one band per quarter (grouped mode only)
  var y1 = d3
    .scaleBand()
    .domain(d3.range(quarters.length))
    .range([0, y0.bandwidth()])
    .padding(0.06);

  // Domain depends on the mode, so it is set in update()
  var x = d3.scaleLinear().range([0, chart.width]);

  var color = d3.scaleOrdinal().domain(d3.range(quarters.length)).range(colors);

  // Axis groups (drawn in update)
  var gridG = chart.g
    .append("g")
    .attr("class", "grid")
    .attr("transform", "translate(0," + chart.height + ")");

  var xAxisG = chart.g
    .append("g")
    .attr("class", "x-axis")
    .attr("transform", "translate(0," + chart.height + ")");

  chart.g.append("g").attr("class", "y-axis").call(d3.axisLeft(y0));

  DT.axisTitles(chart, "Uploads", "Category");

  // Bar data: each bar knows its value and running total
  var barData = function (d) {
    var running = 0;
    return d.values.map(function (v, i) {
      var bar = {
        quarter: i,
        value: v,
        category: d.category,
        cumStart: running,
        cumEnd: running + v,
      };
      running += v;
      return bar;
    });
  };

  // Where a bar starts and ends along x, for the current mode
  function span(d) {
    if (mode === "grouped") return [0, d.value];
    return [d.cumStart, d.cumEnd];
  }

  var groups = chart.g
    .selectAll(".group")
    .data(rows, function (d) {
      return d.category;
    })
    .join("g")
    .attr("class", "group")
    .attr("transform", function (d) {
      return "translate(0," + y0(d.category) + ")";
    });

  var bars = groups
    .selectAll(".bar")
    .data(barData)
    .join("rect")
    .attr("class", "bar")
    .attr("rx", 2)
    .attr("fill", function (d) {
      return color(d.quarter);
    })
    .on("mousemove", function (event, d) {
      DT.tooltip.show(
        event,
        "<strong>" + d.category + " · " + quarters[d.quarter] + "</strong>" +
          d.value + " uploads",
      );
    })
    .on("mouseleave", function () {
      DT.tooltip.hide();
    });

  // Apply the current layout; animate = false on first draw
  function update(animate) {
    if (mode === "grouped") {
      x.domain([0, 140]);
    } else {
      x.domain([
        0,
        d3.max(rows, function (d) {
          return d.total;
        }),
      ]).nice();
    }

    var t = d3.transition().duration(animate ? 600 : 0).ease(DT.config.ease);

    gridG
      .transition(t)
      .call(d3.axisBottom(x).ticks(7).tickSize(-chart.height).tickFormat(""))
      .call(function (g) {
        g.select(".domain").remove();
      });

    xAxisG
      .transition(t)
      .call(d3.axisBottom(x).ticks(7).tickFormat(d3.format("d")));

    var sel = animate
      ? bars.transition(t)
      : bars
          .attr("width", 0)
          .transition()
          .duration(DT.config.duration)
          .ease(DT.config.ease)
          .delay(function (d) {
            return d.quarter * 60;
          });

    sel
      .attr("y", function (d) {
        return mode === "grouped" ? y1(d.quarter) : 0;
      })
      .attr("height", function () {
        return mode === "grouped" ? y1.bandwidth() : y0.bandwidth();
      })
      .attr("x", function (d) {
        return x(span(d)[0]);
      })
      .attr("width", function (d) {
        var s = span(d);
        return Math.max(0, x(s[1]) - x(s[0]));
      });
  }

  update(false);

  // Legend in the right margin
  var legend = chart.g
    .append("g")
    .attr("class", "legend")
    .attr("transform", "translate(" + (chart.width + 16) + ",0)");

  quarters.forEach(function (q, i) {
    var row = legend
      .append("g")
      .attr("transform", "translate(0," + i * 22 + ")");

    row
      .append("rect")
      .attr("width", 14)
      .attr("height", 14)
      .attr("y", -7)
      .attr("rx", 2)
      .attr("fill", color(i));

    row.append("text").attr("x", 22).attr("dy", "0.35em").text(q);
  });
};