// static/js/main.js

// When the DOM is ready, render all three charts
document.addEventListener("DOMContentLoaded", () => {
  console.log("DOM loaded, rendering charts...");
  renderMentalStatePieChart();
  renderStressByAgeBarChart();
  renderStressBySocialBarChart();
});

// -----------------------------
// Common helpers
// -----------------------------

// Convert raw mental_state values into nicer labels for the UI
function niceStateLabel(state) {
  if (state === "At_Risk") return "At Risk";
  return state;
}

// Fixed color map for mental states
const STATE_COLORS = {
  Healthy: "#4daf4a", // green
  At_Risk: "#ffbf00", // yellow
  Stressed: "#e41a1c", // red
};

// Color scale for stress percentages (0% green → 50% yellow → 100% red)
function makeStressColorScale() {
  return d3
    .scaleLinear()
    .domain([0, 50, 100])
    .range(["#4caf50", "#ffeb3b", "#f44336"]);
}

// Helper to add a centered title at the top of a chart's SVG
function addChartTitle(svg, width, text) {
  svg
    .append("text")
    .attr("class", "chart-title")
    .attr("x", width / 2)
    .attr("y", 22)
    .attr("text-anchor", "middle")
    .attr("font-size", "14px")
    .attr("font-weight", "600")
    .text(text);
}

// ---------------------------------------------------------
// Chart 1: Pie chart – mental state distribution
// ---------------------------------------------------------
function renderMentalStatePieChart() {
  d3.json("/api/mental-state-counts")
    .then((data) => {
      if (!data || data.length === 0) {
        console.warn("No data for /api/mental-state-counts");
        return;
      }

      console.log("Pie data:", data);

      const container = d3.select("#chart1");
      const containerNode = container.node();
      if (!containerNode) {
        console.error("Container #chart1 not found");
        return;
      }

      const width = containerNode.clientWidth || 400;
      const height = 450;
      const margin = 10;
      const titleOffset = 40;

      const radius = Math.min(width, height - titleOffset) / 2 - margin;

      // Create SVG
      const svg = container
        .append("svg")
        .attr("width", width)
        .attr("height", height);

      // Add chart title (top center)
      addChartTitle(svg, width, "Overall mental state distribution");

      // Main group centered in the container
      const g = svg
        .append("g")
        .attr(
          "transform",
          "translate(" + width / 2 + "," + (height / 2 + titleOffset / 4) + ")",
        );

      // Total number of people (used for percentages)
      const total = d3.sum(data, (d) => d.count);

      // Pie layout based on counts
      const pie = d3
        .pie()
        .sort(null)
        .value((d) => d.count);

      // Base arc for slices
      const arc = d3.arc().innerRadius(0).outerRadius(radius);

      // Arc used on hover (slightly larger radius)
      const arcHover = d3
        .arc()
        .innerRadius(0)
        .outerRadius(radius + 10);

      // Arc used to place labels just outside the pie
      const outerArc = d3
        .arc()
        .innerRadius(radius * 0.9)
        .outerRadius(radius * 0.9);

      // Tooltip for hover information
      const tooltip = d3
        .select("body")
        .append("div")
        .attr("class", "tooltip")
        .style("position", "absolute")
        .style("background", "#ffffff")
        .style("border", "1px solid #ccc")
        .style("border-radius", "4px")
        .style("padding", "6px 8px")
        .style("font-size", "12px")
        .style("pointer-events", "none")
        .style("opacity", 0);

      const pieData = pie(data);
      console.log("Pie layout (debug):", pieData);

      // -----------------------------
      // Slices
      // -----------------------------
      g.selectAll("path.slice")
        .data(pieData)
        .join("path")
        .attr("class", "slice")
        .attr("d", arc)
        .attr("fill", (d) => STATE_COLORS[d.data.mental_state] || "#999999")
        .attr("stroke", "#fff")
        .attr("stroke-width", 1)
        .on("mouseover", function (event, d) {
          d3.select(this).transition().duration(150).attr("d", arcHover);

          const perc = ((d.data.count / total) * 100).toFixed(1);
          const niceLabel = niceStateLabel(d.data.mental_state);

          tooltip
            .style("opacity", 1)
            .html(
              "<strong>" +
                niceLabel +
                "</strong><br/>People: " +
                d.data.count +
                "<br/>Share: " +
                perc +
                "%",
            );
        })
        .on("mousemove", function (event) {
          tooltip
            .style("left", event.pageX + 10 + "px")
            .style("top", event.pageY + 10 + "px");
        })
        .on("mouseout", function () {
          d3.select(this).transition().duration(150).attr("d", arc);
          tooltip.style("opacity", 0);
        });

      // -----------------------------
      // Leader lines (from slices to labels)
      // -----------------------------
      g.selectAll("polyline")
        .data(pieData)
        .join("polyline")
        .attr("fill", "none")
        .attr("stroke", "#555")
        .attr("stroke-width", 1)
        .attr("points", (d) => {
          const posA = arc.centroid(d); // center of slice
          const posB = outerArc.centroid(d); // near the edge
          const posC = outerArc.centroid(d); // extended outward

          const midAngle = d.startAngle + (d.endAngle - d.startAngle) / 2;
          // move label horizontally to left or right side
          posC[0] = radius * 1.12 * (midAngle < Math.PI ? 1 : -1);

          return [posA, posB, posC];
        });

      // -----------------------------
      // External labels with background boxes
      // -----------------------------
      const labelGroups = g
        .selectAll("g.label-group")
        .data(pieData)
        .join("g")
        .attr("class", "label-group")
        .attr("transform", (d) => {
          const pos = outerArc.centroid(d);
          const midAngle = d.startAngle + (d.endAngle - d.startAngle) / 2;

          // x: label on the right or left side of the chart
          pos[0] = radius * 1.15 * (midAngle < Math.PI ? 1 : -1);

          // Vertical offset to separate labels on the right side
          let offsetY = 0;

          if (midAngle < Math.PI) {
            // right side of the chart
            if (d.data.mental_state === "Healthy") {
              offsetY = +10; // move slightly down
            } else if (d.data.mental_state === "At_Risk") {
              offsetY = -4; // move slightly up
            }
          }

          pos[1] += offsetY;

          return `translate(${pos[0]},${pos[1]})`;
        })
        .attr("text-anchor", (d) => {
          const midAngle = d.startAngle + (d.endAngle - d.startAngle) / 2;
          return midAngle < Math.PI ? "start" : "end";
        });

      // Add text and background rectangle for each label
      labelGroups.each(function (d) {
        const group = d3.select(this);
        const perc = Math.round((d.data.count / total) * 100);
        const niceLabel = niceStateLabel(d.data.mental_state);
        const labelText = niceLabel + " (" + perc + "%)";

        // Text element
        const text = group
          .append("text")
          .attr("class", "label")
          .attr("font-size", "11px")
          .attr("alignment-baseline", "middle")
          .text(labelText);

        // Measure text to draw background rectangle
        const bbox = text.node().getBBox();

        group
          .insert("rect", "text")
          .attr("x", bbox.x - 4)
          .attr("y", bbox.y - 2)
          .attr("width", bbox.width + 8)
          .attr("height", bbox.height + 4)
          .attr("fill", "rgba(0, 0, 0, 0.06)")
          .attr("rx", 3);
      });
    })
    .catch((err) => {
      console.error("Error while fetching /api/mental-state-counts", err);
    });
}

// ---------------------------------------------------------
// Chart 2: Bars – % of “Stressed” by age group
// ---------------------------------------------------------
function renderStressByAgeBarChart() {
  d3.json("/api/stress-by-age-group")
    .then((data) => {
      if (!data || data.length === 0) {
        console.warn("No data for /api/stress-by-age-group");
        return;
      }

      console.log("Age/stress bar data:", data);

      const container = d3.select("#chart2");
      const containerNode = container.node();
      if (!containerNode) {
        console.error("Container #chart2 not found");
        return;
      }

      const width = containerNode.clientWidth || 600;
      const height = 350;
      // Extra top margin to leave space for the title
      const margin = { top: 50, right: 20, bottom: 60, left: 60 };

      // Create SVG
      const svg = container
        .append("svg")
        .attr("width", width)
        .attr("height", height);

      // Add chart title
      addChartTitle(svg, width, "Stress by age group");

      // X axis: age groups (categorical)
      const ageGroups = data.map((d) => d.age_group);

      const x = d3
        .scaleBand()
        .domain(ageGroups)
        .range([margin.left, width - margin.right])
        .padding(0.2);

      // Y axis: stress percentage
      const y = d3
        .scaleLinear()
        .domain([0, d3.max(data, (d) => d.stress_percentage)])
        .nice()
        .range([height - margin.bottom, margin.top]);

      // Color scale based on stress percentage
      const colorScale = makeStressColorScale();

      // Axes
      const xAxis = d3.axisBottom(x);
      const yAxis = d3
        .axisLeft(y)
        .ticks(5)
        .tickFormat((d) => d + "%");

      svg
        .append("g")
        .attr("transform", "translate(0," + (height - margin.bottom) + ")")
        .call(xAxis)
        .selectAll("text")
        .attr("transform", "rotate(-45)")
        .style("text-anchor", "end");

      svg
        .append("g")
        .attr("transform", "translate(" + margin.left + ",0)")
        .call(yAxis);

      // Tooltip
      const tooltip = d3
        .select("body")
        .append("div")
        .attr("class", "tooltip")
        .style("position", "absolute")
        .style("background", "#ffffff")
        .style("border", "1px solid #ccc")
        .style("border-radius", "4px")
        .style("padding", "6px 8px")
        .style("font-size", "12px")
        .style("pointer-events", "none")
        .style("opacity", 0);

      // Bars
      svg
        .selectAll("rect.bar")
        .data(data)
        .join("rect")
        .attr("class", "bar")
        .attr("x", (d) => x(d.age_group))
        .attr("y", (d) => y(d.stress_percentage))
        .attr("width", x.bandwidth())
        .attr("height", (d) => height - margin.bottom - y(d.stress_percentage))
        .attr("fill", (d) => colorScale(d.stress_percentage))
        .on("mouseover", function (event, d) {
          const baseColor = colorScale(d.stress_percentage);
          const darker = d3.color(baseColor).darker(0.7);

          d3.select(this).transition().duration(100).attr("fill", darker);

          tooltip
            .style("opacity", 1)
            .html(
              "<strong>Age group:</strong> " +
                d.age_group +
                "<br/>" +
                "Stressed people: " +
                d.stress_percentage +
                "%",
            );
        })
        .on("mousemove", function (event) {
          tooltip
            .style("left", event.pageX + 10 + "px")
            .style("top", event.pageY + 10 + "px");
        })
        .on("mouseout", function (event, d) {
          d3.select(this)
            .transition()
            .duration(100)
            .attr("fill", colorScale(d.stress_percentage));

          tooltip.style("opacity", 0);
        });
    })
    .catch((err) => {
      console.error("Error while fetching /api/stress-by-age-group", err);
    });
}

// ---------------------------------------------------------
// Chart 3: Bars – % of “Stressed” by social media time
// ---------------------------------------------------------
function renderStressBySocialBarChart() {
  d3.json("/api/stress-by-social-time")
    .then((data) => {
      if (!data || data.length === 0) {
        console.warn("No data for /api/stress-by-social-time");
        return;
      }

      console.log("Social-time/stress bar data:", data);

      const container = d3.select("#chart3");
      const containerNode = container.node();
      if (!containerNode) {
        console.error("Container #chart3 not found");
        return;
      }

      const width = containerNode.clientWidth || 600;
      const height = 350;
      // Extra top margin for the title
      const margin = { top: 50, right: 20, bottom: 60, left: 60 };

      // Create SVG
      const svg = container
        .append("svg")
        .attr("width", width)
        .attr("height", height);

      // Add chart title
      addChartTitle(svg, width, "Stress by time on social media");

      // X axis: social media time groups (categorical)
      const socialGroups = data.map((d) => d.social_time_group);

      const x = d3
        .scaleBand()
        .domain(socialGroups)
        .range([margin.left, width - margin.right])
        .padding(0.2);

      // Y axis: stress percentage
      const y = d3
        .scaleLinear()
        .domain([0, d3.max(data, (d) => d.stress_percentage)])
        .nice()
        .range([height - margin.bottom, margin.top]);

      // Color scale based on stress percentage
      const colorScale = makeStressColorScale();

      // Axes
      const xAxis = d3.axisBottom(x);
      const yAxis = d3
        .axisLeft(y)
        .ticks(5)
        .tickFormat((d) => d + "%");

      svg
        .append("g")
        .attr("transform", "translate(0," + (height - margin.bottom) + ")")
        .call(xAxis);

      svg
        .append("g")
        .attr("transform", "translate(" + margin.left + ",0)")
        .call(yAxis);

      // Tooltip
      const tooltip = d3
        .select("body")
        .append("div")
        .attr("class", "tooltip")
        .style("position", "absolute")
        .style("background", "#ffffff")
        .style("border", "1px solid #ccc")
        .style("border-radius", "4px")
        .style("padding", "6px 8px")
        .style("font-size", "12px")
        .style("pointer-events", "none")
        .style("opacity", 0);

      // Bars
      svg
        .selectAll("rect.bar-social")
        .data(data)
        .join("rect")
        .attr("class", "bar-social")
        .attr("x", (d) => x(d.social_time_group))
        .attr("y", (d) => y(d.stress_percentage))
        .attr("width", x.bandwidth())
        .attr("height", (d) => height - margin.bottom - y(d.stress_percentage))
        .attr("fill", (d) => colorScale(d.stress_percentage))
        .on("mouseover", function (event, d) {
          const baseColor = colorScale(d.stress_percentage);
          const darker = d3.color(baseColor).darker(0.7);

          d3.select(this).transition().duration(100).attr("fill", darker);

          tooltip
            .style("opacity", 1)
            .html(
              "<strong>Time on social media:</strong> " +
                d.social_time_group +
                "<br/>" +
                "Stressed people: " +
                d.stress_percentage +
                "%",
            );
        })
        .on("mousemove", function (event) {
          tooltip
            .style("left", event.pageX + 10 + "px")
            .style("top", event.pageY + 10 + "px");
        })
        .on("mouseout", function (event, d) {
          d3.select(this)
            .transition()
            .duration(100)
            .attr("fill", colorScale(d.stress_percentage));

          tooltip.style("opacity", 0);
        });
    })
    .catch((err) => {
      console.error("Error while fetching /api/stress-by-social-time", err);
    });
}
