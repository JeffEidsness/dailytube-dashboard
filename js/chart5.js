var CHART5_TOKENS = [
  "--chart-1",
  "--chart-2",
  "--chart-3",
  "--chart-4",
];

DT.charts.chart5 = function (data) {
  var quarters = ["Q1", "Q2", "Q3", "Q4"];
  var maxCategories = 4;
  var mode = "grouped";

  var rows = d3
    .rollups(
      data.channels.filter(function (c) {
        return c.category;
      }),
      function (v) {
        return quarters.map(function (q, i) {
          return d3.sum(v, function (c) {
            return c.income[i];
          });
        });
      },
      function (c) {
        return c.category;
      }
    )
    .map(function (p) {
      return {
        category: p[0],
        values: p[1],
        total: d3.sum(p[1]),
      };
    })
    .sort(function (a, b) {
      return d3.descending(a.total, b.total);
    })
    .slice(0, maxCategories);

  if (!rows.length) return;

  var fmt = d3.format("~s");
  var groupHeight = 90;

  var chart = DT.makeChart(
    "chart5",
    "Horizontal bar chart of income by category and quarter.",
    {
      height: rows.length * groupHeight + 40,
      margin: { left: 100, right: 80, top: 12 },
    }
  );

  var controls = d3.select("#chart5-controls");

  controls.selectAll("*").remove();

  var seg = controls
    .append("div")
    .attr("class", "segmented")
    .attr("role", "radiogroup")
    .attr("aria-label", "Bar layout");

  [
    { value: "grouped", label: "Grouped" },
    { value: "stacked", label: "Stacked" },
  ].forEach(function (o) {
    var id = "chart5-mode-" + o.value;

    seg
      .append("input")
      .attr("type", "radio")
      .attr("name", "chart5-mode")
      .attr("id", id)
      .attr("value", o.value)
      .property("checked", o.value === mode)
      .on("change", function () {
        mode = o.value;
        update(true);
      });

    seg.append("label").attr("for", id).text(o.label);
  });

  var y0 = d3
    .scaleBand()
    .domain(
      rows.map(function (d) {
        return d.category;
      })
    )
    .range([0, chart.height])
    .paddingInner(0.25);

  var y1 = d3
    .scaleBand()
    .domain(d3.range(quarters.length))
    .range([0, y0.bandwidth()])
    .padding(0.06);

  var x = d3.scaleLinear().range([0, chart.width]);

  function color(i) {
    return "var(" + CHART5_TOKENS[i] + ")";
  }

  var gridG = chart.g
    .append("g")
    .attr("class", "grid")
    .attr("transform", "translate(0," + chart.height + ")");

  var xAxisG = chart.g
    .append("g")
    .attr("class", "x-axis")
    .attr("transform", "translate(0," + chart.height + ")");

  chart.g
    .append("g")
    .attr("class", "y-axis")
    .call(d3.axisLeft(y0));

  DT.axisTitles(chart, "Income", "Category");

  function barData(d) {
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
  }

  function span(d) {
    if (mode === "grouped") return [0, d.value];
    return [d.cumStart, d.cumEnd];
  }

  var groups = chart.g
    .selectAll(".group")
    .data(rows)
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
    .style("fill", function (d) {
      return color(d.quarter);
    })
    .on("mousemove", function (event, d) {
      DT.tooltip.show(
        event,
        "<strong>" +
          d.category +
          " · " +
          quarters[d.quarter] +
          "</strong>" +
          d3.format(",")(d.value) +
          " income"
      );
    })
    .on("mouseleave", function () {
      DT.tooltip.hide();
    });

  function update(animate) {
    if (mode === "grouped") {
      x
        .domain([
          0,
          d3.max(rows, function (d) {
            return d3.max(d.values);
          }),
        ])
        .nice();
    } else {
      x
        .domain([
          0,
          d3.max(rows, function (d) {
            return d.total;
          }),
        ])
        .nice();
    }

    var t = d3
      .transition()
      .duration(animate ? 600 : 0)
      .ease(DT.config.ease);

    gridG
      .transition(t)
      .call(
        d3
          .axisBottom(x)
          .ticks(7)
          .tickSize(-chart.height)
          .tickFormat("")
      )
      .call(function (g) {
        g.select(".domain").remove();
      });

    xAxisG
      .transition(t)
      .call(d3.axisBottom(x).ticks(7).tickFormat(fmt));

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
        return mode === "grouped"
          ? y1.bandwidth()
          : y0.bandwidth();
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
      .style("fill", color(i));

    row
      .append("text")
      .attr("x", 22)
      .attr("dy", "0.35em")
      .style("font-family", "var(--font-data)")
      .style("font-size", "var(--fs-legend)")
      .style("fill", "var(--color-text)")
      .text(q);
  });
};