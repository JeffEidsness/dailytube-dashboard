/* chart2.js – Scatter: Likes vs subscribers, with brush selection.*/

DT.charts.chart2 = function (data) {
  var area = d3.select("#chart2-area");
  var W = area.node().clientWidth || 540;
  var H = 360;
  var margin = { top: 20, right: 20, bottom: 58, left: 76 };
  var innerW = W - margin.left - margin.right;
  var innerH = H - margin.top - margin.bottom;

  var svg = area
    .append("svg")
    .attr("viewBox", [0, 0, W, H])
    .attr("width", "100%")
    .attr("height", "100%")
    .attr(
      "aria-label",
      "Scatter plot of likes versus subscribers for top YouTube channels. Drag to select a region.",
    );

  var g = svg
    .append("g")
    .attr("transform", "translate(" + margin.left + "," + margin.top + ")");

  /* ── Data: drop rows with missing values ── */
  var channels = data.channels.filter(function (d) {
    return d.followers != null && d.likes != null;
  });

  /* ── Scales ── */
  var xScale = d3
    .scaleLinear()
    .domain([
      0,
      d3.max(channels, function (d) {
        return d.followers;
      }),
    ])
    .nice()
    .range([0, innerW]);

  var yScale = d3
    .scaleLinear()
    .domain([
      0,
      d3.max(channels, function (d) {
        return d.likes;
      }),
    ])
    .nice()
    .range([innerH, 0]);

  /* ── Axes ── */
  g.append("g")
    .attr("transform", "translate(0," + innerH + ")")
    .call(
      d3
        .axisBottom(xScale)
        .ticks(6)
        .tickFormat(function (d) {
          return DT.fmt.short(d);
        }),
    )
    .selectAll("text")
    .attr("class", "tick-label");

  g.append("g")
    .call(
      d3
        .axisLeft(yScale)
        .ticks(6)
        .tickFormat(function (d) {
          return DT.fmt.short(d);
        }),
    )
    .selectAll("text")
    .attr("class", "tick-label");

  /* ── Axis titles ── */
  svg
    .append("text")
    .attr("class", "axis-title")
    .attr("x", margin.left + innerW / 2)
    .attr("y", H - 10)
    .attr("text-anchor", "middle")
    .text("Subscribers");

  svg
    .append("text")
    .attr("class", "axis-title")
    .attr("transform", "rotate(-90)")
    .attr("x", -(margin.top + innerH / 2))
    .attr("y", 18)
    .attr("text-anchor", "middle")
    .text("Likes");

  /* ── Clip path so dots don't overflow axes ── */
  g.append("clipPath")
    .attr("id", "chart2-clip")
    .append("rect")
    .attr("width", innerW)
    .attr("height", innerH);

  /* ── Dots ── */
  var dotsG = g.append("g").attr("clip-path", "url(#chart2-clip)");

  var dots = dotsG
    .selectAll("circle")
    .data(channels)
    .join("circle")
    /* .pt class needed for .pt.is-dimmed rule in components.css */
    .attr("class", "pt")
    .attr("r", 5)
    .attr("cx", function (d) {
      return xScale(d.followers);
    })
    .attr("cy", function (d) {
      return yScale(d.likes);
    })
    .style("fill", "var(--chart-1)")
    .style("fill-opacity", 0)
    .style("stroke", "var(--chart-2)")
    .style("stroke-width", 1)
    .on("mouseover mousemove", function (event, d) {
      DT.tooltip.show(
        event,
        "<strong>" +
          d.name +
          "</strong><br>" +
          "Subscribers: " +
          DT.fmt.short(d.followers) +
          "<br>" +
          "Likes: " +
          DT.fmt.short(d.likes),
      );
    })
    .on("mouseout", function () {
      DT.tooltip.hide();
    });

  /* ── Animate in ── */
  dots
    .transition()
    .duration(DT.config.duration)
    .ease(DT.config.ease)
    .style("fill-opacity", 0.8);

  /* ── Brush (rectangular selection) ── */
  var brush = d3
    .brush()
    .extent([
      [0, 0],
      [innerW, innerH],
    ])
    .on("brush", onBrush)
    .on("end", onBrushEnd);

  /* Brush sits above dots to receive pointer events */
  var brushG = g.append("g").attr("class", "brush").call(brush);

  /* Apply pattern-library class to D3's selection rect */
  brushG.select("rect.selection").attr("class", "selection brush-sel");
  dotsG.raise();

  function onBrush(event) {
    if (!event.selection) return;
    var x0 = event.selection[0][0],
      y0 = event.selection[0][1];
    var x1 = event.selection[1][0],
      y1 = event.selection[1][1];

    dots.classed("is-dimmed", function (d) {
      var px = xScale(d.followers);
      var py = yScale(d.likes);
      return !(px >= x0 && px <= x1 && py >= y0 && py <= y1);
    });
  }

  function onBrushEnd(event) {
    if (!event.selection) {
      /* Cleared → restore all dots */
      dots.classed("is-dimmed", false);
    }
  }
};
