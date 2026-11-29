/* chart3.js: Number of top YouTubers by country */
DT.charts.chart3 = function (data) {
  var counts = DT.countBy(data.channels, "country");
  var rowHeight = 24;

  var chart = DT.makeChart(
    "chart3",
    "Horizontal bar chart of the number of top YouTube channels per country. " +
      DT.countryName(counts[0].key) +
      " has the most with " +
      counts[0].value +
      ".",
    {
      height: counts.length * rowHeight + 80,
      margin: { left: 128, right: 36, top: 12 },
    },
  );

  /* Scales */
  var y = d3
    .scaleBand()
    .domain(
      counts.map(function (d) {
        return d.key;
      }),
    )
    .range([0, chart.height])
    .padding(0.2);

  var x = d3
    .scaleLinear()
    .domain([
      0,
      d3.max(counts, function (d) {
        return d.value;
      }),
    ])
    .nice()
    .range([0, chart.width]);

  /* Vertical gridlines */
  chart.g
    .append("g")
    .attr("class", "grid")
    .attr("transform", "translate(0," + chart.height + ")")
    .call(d3.axisBottom(x).ticks(5).tickSize(-chart.height).tickFormat(""))
    .call(function (g) {
      g.select(".domain").remove();
    });

  /* Axes */
  chart.g
    .append("g")
    .attr("class", "x-axis")
    .attr("transform", "translate(0," + chart.height + ")")
    .call(d3.axisBottom(x).ticks(5).tickFormat(d3.format("d")));

  chart.g
    .append("g")
    .attr("class", "y-axis")
    .call(d3.axisLeft(y).tickFormat(DT.countryName));

  DT.axisTitles(chart, "Number of channels", "Country");

  /* Bars  */
  chart.g
    .selectAll(".bar")
    .data(counts, function (d) {
      return d.key;
    })
    .join("rect")
    .attr("class", "bar")
    .attr("x", 0)
    .attr("y", function (d) {
      return y(d.key);
    })
    .attr("height", y.bandwidth())
    .attr("rx", 2)
    .attr("fill", function (d, i) {
      return i === 0 ? DT.color(5) : DT.color(1);
    })
    .attr("width", 0)
    .on("mousemove", function (event, d) {
      DT.tooltip.show(
        event,
        "<strong>" +
          DT.countryName(d.key) +
          "</strong>" +
          d.value +
          (d.value === 1 ? " channel" : " channels"),
      );
    })
    .on("mouseleave", function () {
      DT.tooltip.hide();
    })
    .transition()
    .duration(DT.config.duration)
    .ease(DT.config.ease)
    .delay(function (d, i) {
      return i * 40;
    })
    .attr("width", function (d) {
      return x(d.value);
    });

  /* Value labels at the end of each bar */
  chart.g
    .selectAll(".value-label")
    .data(counts)
    .join("text")
    .attr("class", "value-label")
    .attr("x", function (d) {
      return x(d.value) + 6;
    })
    .attr("y", function (d) {
      return y(d.key) + y.bandwidth() / 2;
    })
    .attr("dy", "0.35em")
    .attr("opacity", 0)
    .text(function (d) {
      return d.value;
    })
    .transition()
    .delay(DT.config.duration)
    .duration(300)
    .attr("opacity", 1);
};
