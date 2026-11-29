DT.paths = {
  channels: "data/top_100_youtubers.csv",
  yearlyViews: "data/avg_view_every_year.csv",
};

/* Full country names */
DT.countryNames = {
  US: "United States",
  IN: "India",
  BR: "Brazil",
  KR: "South Korea",
  MX: "Mexico",
  RU: "Russia",
  CA: "Canada",
  SV: "El Salvador",
  CL: "Chile",
  NO: "Norway",
  PR: "Puerto Rico",
  BY: "Belarus",
  PH: "Philippines",
  TH: "Thailand",
};

DT.countryName = function (code) {
  return DT.countryNames[code] || code;
};

/* Turns values into numbers if written differently */
DT.toNumber = function (value) {
  if (value === undefined || value === null) return null;
  var cleaned = String(value).replace(/,/g, "").trim();
  if (cleaned === "") return null;
  var n = +cleaned;
  return isNaN(n) ? null : n;
};

/* Some of the CSV files start with "BOM" character,
   that turns the first column name "Year" into "﻿Year".
   This removes it from every column name. */
DT.cleanKeys = function (row) {
  var out = {};
  Object.keys(row).forEach(function (key) {
    out[key.replace(/^﻿/, "").trim()] = row[key];
  });
  return out;
};

DT.loadData = function () {
  return Promise.all([
    d3.csv(DT.paths.channels),
    d3.csv(DT.paths.yearlyViews),
  ]).then(function (files) {
    var channelRows = files[0].map(DT.cleanKeys);
    var yearRows = files[1].map(DT.cleanKeys);

    /* Channels */
    var seen = new Set();
    var channels = [];

    channelRows.forEach(function (r) {
      var name = (r["ChannelName"] || "").trim();
      if (!name || seen.has(name)) return;
      seen.add(name);

      var income = ["Income q1", "Income q2", "Income q3", "Income q4"].map(
        function (k) {
          return DT.toNumber(r[k]) || 0;
        },
      );

      channels.push({
        name: name,
        country: (r["Country"] || "").trim(),
        category: (r["MainVideo Category"] || "").trim(),
        followers: DT.toNumber(r["followers"]),
        likes: DT.toNumber(r["Likes"]),
        views: DT.toNumber(r["Views"]),
        income: income,
        incomeTotal: d3.sum(income),
        raw: r,
      });
    });

    /* Average views per year  */
    var top5 = Object.keys(yearRows[0] || {}).filter(function (k) {
      return k !== "Year";
    });

    var yearlyViews = yearRows.map(function (r) {
      var values = {};
      top5.forEach(function (name) {
        values[name] = DT.toNumber(r[name]);
      });
      return { year: DT.toNumber(r["Year"]), values: values };
    });

    DT.data = {
      channels: channels,
      yearlyViews: yearlyViews,
      top5: top5,
      rowsInFile: channelRows.length,
    };

    return DT.data;
  });
};

/* Small helpers for counting, used by multiple charts */

DT.countBy = function (rows, field) {
  return d3
    .rollups(
      rows,
      function (v) {
        return v.length;
      },
      function (d) {
        return d[field];
      },
    )
    .map(function (p) {
      return { key: p[0], value: p[1] };
    })
    .sort(function (a, b) {
      return d3.descending(a.value, b.value);
    });
};

DT.sumBy = function (rows, field, valueField) {
  return d3
    .rollups(
      rows,
      function (v) {
        return d3.sum(v, function (d) {
          return d[valueField];
        });
      },
      function (d) {
        return d[field];
      },
    )
    .map(function (p) {
      return { key: p[0], value: p[1] };
    })
    .sort(function (a, b) {
      return d3.descending(a.value, b.value);
    });
};
