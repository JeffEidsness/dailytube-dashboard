/* Loads the data, then draws every chart */
(function () {
  var order = [
    "kpi",
    "chart1",
    "chart2",
    "chart3",
    "chart4",
    "chart5",
    "chart6",
  ];

  DT.loadData()
    .then(function (data) {
      order.forEach(function (name) {
        var draw = DT.charts[name];

        if (typeof draw !== "function") {
          if (name !== "kpi") DT.message(name, "Chart goes here");
          return;
        }

        try {
          draw(data);
        } catch (err) {
          console.error("Error drawing " + name + ":", err);
          if (name !== "kpi")
            DT.message(
              name,
              "This chart couldn't be drawn. See the browser console (F12).",
            );
        }
      });
    })
    .catch(function (err) {
      console.error("Data failed to load:", err);
      d3.selectAll(".kpi-card").classed("is-loaded", true);
      ["chart1", "chart2", "chart3", "chart4", "chart5", "chart6"].forEach(
        function (id) {
          DT.message(
            id,
            "The data couldn't load. Open this dashboard through XAMPP " +
              "(http://localhost/...), not by double-clicking the file.",
          );
        },
      );
    });

  // Hide the tooltip
  window.addEventListener(
    "scroll",
    function () {
      DT.tooltip.hide();
    },
    { passive: true },
  );
})();
