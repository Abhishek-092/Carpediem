"use client";

import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from "chart.js";
import { Radar } from "react-chartjs-2";

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

export default function StatRadarChart({ stats }) {
  const values = [
    stats?.career || 0,
    stats?.learning || 0,
    stats?.creative || 0,
    stats?.social || 0,
    stats?.health || 0,
    stats?.personality || 0,
  ];
  const maxStatVal = Math.max(10, ...values);
  const calculatedMax = Math.max(30, Math.ceil(maxStatVal / 10) * 10);

  const data = {
    labels: ["Career", "Learning", "Creative", "Social", "Vitality", "Mindset"],
    datasets: [
      {
        label: "Attribute",
        data: values,
        backgroundColor: "rgba(229, 169, 59, 0.16)",
        borderColor: "#E5A93B",
        pointBackgroundColor: "#E5A93B",
        pointBorderColor: "#1B1D22",
        pointBorderWidth: 1.5,
        pointRadius: 3,
        pointHoverRadius: 5,
        borderWidth: 1.8,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      r: {
        angleLines: { color: "rgba(240, 237, 230, 0.08)" },
        grid: { color: "rgba(240, 237, 230, 0.08)" },
        pointLabels: {
          color: "#A19E95",
          font: { family: "DM Sans, sans-serif", size: 11, weight: "500" },
        },
        ticks: { display: false, stepSize: calculatedMax / 5 },
        min: 0,
        max: calculatedMax,
      },
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "#23262D",
        titleColor: "#F0EDE6",
        bodyColor: "#E5A93B",
        borderColor: "rgba(240, 237, 230, 0.12)",
        borderWidth: 1,
        displayColors: false,
      },
    },
  };

  return (
    <div className="w-full h-full">
      <Radar data={data} options={options} />
    </div>
  );
}
