import React from "react";
import { Calendar, FileText } from "lucide-react";

export default function OverviewStep() {
  const ancTimeline = [
    { date: "Jul 18, 2025", ga: "39w 5d", weight: "198 kg", bp: "125/90", pulse: "105", sfh: "105" },
    { date: "Jul 11, 2025", ga: "38w 5d", weight: "198 kg", bp: "110/90", pulse: "108" },
    { date: "Jul 8, 2025", ga: "38w 2d", weight: "200 kg", pulse: "108", sfh: "108" },
    { date: "Jul 1, 2025", ga: "37w 2d", weight: "38 kg", bp: "111/85", pulse: "108", sfh: "108" },
  ];

  const ancVisitRisks = [
    { date: "Jul 18, 2025", risk: "Bladder damage.", plan: "Do tests and then start treatment.", details: "BP: 125/90, Weight: 198 kg, Pulse: 105, SFH: 308" },
    { date: "Jul 11, 2025", risk: "Heat absorbed in body", plan: "Check blood tests and medications", details: "BP: 110/90, Weight: 198 kg, Pulse: 108" },
    { date: "Jul 8, 2025", risk: "Severe risk in 3–4 weeks", plan: "Immediate scanning required", details: "Weight: 200 kg, Pulse: 108, SFH: 96" },
    { date: "Jul 1, 2025", risk: "Frequent fevers", plan: "Bed rest for 2 weeks", details: "Weight: 38 kg, Pulse: 108, SFH: 308" },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-md p-4 overflow-auto max-h-[calc(100vh-100px)] scrollbar-thin scrollbar-thumb-gray-400">
      <div className="grid grid-cols-1 lg:grid-cols-8 gap-4 p-4">
        {/* LEFT */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          {/* Risks Table */}
          <div className="bg-white border border-secondary rounded-lg shadow-sm p-4">
            <h2 className="text-red-600 font-semibold mb-3">All Identified Risks</h2>
            <div className="border border-secondary rounded-md overflow-hidden">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-100 text-left">
                  <tr>
                    <th className="p-2 w-1/6 font-semibold text-gray-700">Date</th>
                    <th className="p-2 w-1/3 font-semibold text-gray-700">Risks</th>
                    <th className="p-2 w-1/2 font-semibold text-gray-700">Plan of Management</th>
                  </tr>
                </thead>
                <tbody>
                  {ancVisitRisks.map((r, idx) => (
                    <tr key={idx} className="border-t">
                      <td className="p-2 align-top text-gray-800">{r.date}</td>
                      <td className="p-2 align-top text-gray-700">
                        {r.risk}
                        <div className="text-xs text-gray-500 mt-1">{r.details}</div>
                      </td>
                      <td className="p-2 align-top text-gray-700">{r.plan}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* ANC Summary */}
          <div className="bg-white border border-secondary rounded-lg shadow-sm p-4">
            <div className="flex justify-between items-center mb-2">
              <h2 className="font-semibold text-gray-800">Last ANC Summary</h2>
              {/* <a href="#" className="text-sm text-blue-600 hover:underline">View</a> */}
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-y-2 text-sm text-gray-700">
              <div><p className="font-medium">Visit Date</p><p>Jul 18, 2025</p></div>
              <div><p className="font-medium">Visit Type</p><p>Triage</p></div>
              <div><p className="font-medium">Weight</p><p className="text-red-600 font-semibold">198 kg</p></div>
              <div><p className="font-medium">BP</p><p className="text-red-600 font-semibold">125/90</p></div>
              <div><p className="font-medium">Pulse</p><p>N/A</p></div>
              <div><p className="font-medium">SFH</p><p>308</p></div>
            </div>
            <div className="mt-4 text-sm text-gray-700">
              <p className="font-medium">Complaints by Patient</p>
              <p>Too much vomiting and stomach pain.</p>
            </div>
            <div className="mt-2 text-sm text-gray-700">
              <p className="font-medium">Risks Noted</p>
              <p>Bladder damage.</p>
            </div>
          </div>

          {/* Reports */}
          <div className="bg-white border border-secondary rounded-lg shadow-sm p-4">
            <div className="flex justify-between items-center mb-2">
              <h2 className="font-semibold text-gray-800">Scans & Test Reports</h2>
              <a href="#" className="text-sm text-blue-600 hover:underline">View Report</a>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-700">
              <FileText className="w-4 h-4 text-gray-500" />
              <span>Ultrasound - 1st Trimester</span>
            </div>
          </div>
        </div>

        {/* RIGHT — Timeline */}
        <div className="lg:col-span-2">
          <div className="bg-white border border-secondary rounded-lg shadow-sm p-4">
            <div className="flex justify-between items-center mb-3">
              <h2 className="font-semibold text-gray-800">ANC Timeline</h2>
              <a href="#" className="text-sm text-blue-600 hover:underline">View</a>
            </div>
            <div className="space-y-4">
              {ancTimeline.map((item, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <div className="pt-1">
                    <Calendar className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="flex-1 border-l-2 border-gray-200 pl-3">
                    <p className="text-sm font-semibold text-gray-800">{item.date}</p>
                    <p className="text-xs text-gray-500 mb-1">Gestational Age: {item.ga}</p>
                    <div className="text-xs space-y-0.5">
                      <p>Weight: {item.weight}</p>
                      {item.bp && <p>BP: {item.bp}</p>}
                      {item.pulse && <p>Pulse: {item.pulse}</p>}
                      {item.sfh && <p>SFH: {item.sfh}</p>}
                    </div>
                    <span className="inline-block mt-1 text-xs text-red-600 bg-red-100 px-2 py-0.5 rounded">Risk Noted</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
