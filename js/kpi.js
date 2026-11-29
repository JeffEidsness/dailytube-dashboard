/* kpi.js: Charts 7, 8 and 9 (single-value charts)
     Chart 7: category with the most subscribers
     Chart 8: country with the most top YouTubers
     Chart 9: channel with the most subscribers*/

DT.charts.kpi = function (data) {
  var channels = data.channels;

  /* Chart 7: category with most subscribers */
  var byCategory = DT.sumBy(channels, "category", "followers");
  var topCategory = byCategory[0];

  /* Chart 8: country with most channels */
  var byCountry = DT.countBy(channels, "country");
  var topCountry = byCountry[0];

  /* Chart 9: most subscribed channel  */
  var topChannel = channels.slice().sort(function (a, b) {
    return d3.descending(a.followers, b.followers);
  })[0];

  showKpi("kpi7", topCategory.key, topCategory.value, function (n) {
    return DT.fmt.short(n) + " combined subscribers";
  });

  showKpi(
    "kpi8",
    DT.countryName(topCountry.key),
    topCountry.value,
    function (n) {
      return Math.round(n) + " of " + channels.length + " top channels";
    },
  );

  showKpi("kpi9", topChannel.name, topChannel.followers, function (n) {
    return DT.fmt.short(n) + " subscribers";
  });
};

/* Fills one KPI card and animates it */
function showKpi(id, valueText, number, detailText) {
  var card = d3.select("#" + id);

  card.select("[data-kpi='value']").text(valueText);

  card
    .select("[data-kpi='detail']")
    .transition()
    .duration(DT.config.duration * 1.5)
    .ease(DT.config.ease)
    .tween("text", function () {
      var el = d3.select(this);
      var i = d3.interpolateNumber(0, number);
      return function (t) {
        el.text(detailText(i(t)));
      };
    });

  card.classed("is-loaded", true);
}
