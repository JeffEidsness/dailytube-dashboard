# DailyTube Dashboard (Project 2)

INFO3171 User Interface & Data Visualization

## How to run

The data files only load through a web server, so use XAMPP:

1. Copy the `dailytube-dashboard` folder into `C:\xampp\htdocs\`
2. Open the XAMPP Control Panel and **Start** Apache
3. Go to **http://localhost/dailytube-dashboard/**

## Who does what

| Person           | Files                                                                                                    | Charts                                                           |
| ---------------- | -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| A: Jeff Eidsness | `index.html`, `css/dashboard.css`, `js/core.js`, `js/data.js`, `js/main.js`, `js/kpi.js`, `js/chart3.js` | Layout, data loading, KPIs 7–9, Chart 3                          |
| B: Malcolm Grace | `js/chart1.js`, `js/chart2.js`, `js/chart6.js`                                                           | Donut, scatter (brush), country dropdown                         |
| C: Sarah McDermid      | `js/chart4.js`, `js/chart5.js`                                                                           | Line (legend, zoom), grouped horizontal bar (radio style change) |

**Only edit your own files.** `index.html` already has a card and a `<script>` tag for every chart, and `main.js` draws each chart automatically once its file defines it.

## Writing a chart

```js
DT.charts.chart1 = function (data) {
  var chart = DT.makeChart("chart1", "Description for screen readers");
  DT.axisTitles(chart, "X title", "Y title");
};
```

## Data

- `data.channels`: one object per channel, with duplicate channels removed:
  `name`, `country`, `category`, `followers`, `likes`, `views`, `income` (`[q1, q2, q3, q4]`), `incomeTotal`, and `raw` (every original column)
- `data.yearlyViews`: `[{ year: 2017, values: { "MrBeast": 12941021, ... } }, ...]`
- `data.top5`: the five channel names from the average-views file

`category` comes from the **MainVideo Category** column. The original CSV files in `data/` are never changed.

## Pattern library classes to use

`.tick-label`, `.axis-title`, `.chart-tooltip`, `.legend-btn`, `.brush-sel`, `.is-dimmed`, `.select`, `.segmented`, `.icon-btn`, `.zoom-controls`. Use colours from `variables.css` only, never typed hex codes.

## Every chart must have

- A title (already in `index.html`), axis titles, and ticks with tick labels
- A smooth transition when the page loads
- The pattern library colours and fonts
