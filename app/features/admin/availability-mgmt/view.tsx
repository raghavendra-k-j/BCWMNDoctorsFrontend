import React from "react";
import { observer } from "mobx-react-lite";
import { useAvailabilityMgmtStore } from "./context";
import { SlotStatus } from "../../appointments/availability-schedule/models";
import { EasyEmptyState } from "../../shared/components/states/easy-empty-state";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../../../ui/components/tabs/tabs";

/**
 * Doctor Schedule Management View Component
 * Notion-inspired clean UI design
 */
export const AvailabilityMgmtView: React.FC = observer(() => {
  const store = useAvailabilityMgmtStore();

  if (!store.currentPractitioner) {
    return (
      <EasyEmptyState
        message="No Practitioner Selected"
        description="Please select a practitioner to manage their availability."
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-light text-gray-900 mb-2">Doctor Schedule</h1>
              <nav className="flex items-center text-sm text-gray-500">
                <span className="hover:text-gray-700 cursor-pointer">Scheduling</span>
                <span className="mx-2 text-gray-400">/</span>
                <span className="text-gray-900">Doctor Schedule</span>
              </nav>
            </div>
            <div className="flex items-center space-x-3">
              <button className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                Save draft
              </button>
              <button className="px-4 py-2 text-sm font-medium bg-black text-white hover:bg-gray-800 rounded-lg transition-colors">
                Publish
              </button>
              <button className="px-4 py-2 text-sm font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
                Discard changes
              </button>
            </div>
          </div>

          {/* Context Bar */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Doctor</label>
                <select className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-colors">
                  <option>{store.currentPractitioner.name}</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Time Zone</label>
                <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-600">
                  EST (UTC-5)
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Effective Range</label>
                <div className="flex items-center space-x-2">
                  <input
                    type="date"
                    className="flex-1 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-colors"
                  />
                  <span className="text-gray-400">→</span>
                  <input
                    type="date"
                    className="flex-1 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-colors"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {store.error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-5 h-5 bg-red-100 rounded-full flex items-center justify-center">
                  <span className="text-red-600 text-xs">!</span>
                </div>
                <p className="text-red-700 text-sm">{store.error}</p>
              </div>
              <button
                onClick={() => store.clearError()}
                className="text-red-600 hover:text-red-800 text-sm font-medium"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <Tabs defaultValue="availability" className="w-full">
            <div className="border-b border-gray-200 px-6">
              <TabsList className="bg-transparent border-0 p-0 h-auto">
                <TabsTrigger
                  value="availability"
                  className="px-6 py-4 text-sm font-medium text-gray-600 hover:text-gray-900 data-[state=active]:text-gray-900 data-[state=active]:border-b-2 data-[state=active]:border-gray-900 data-[state=active]:bg-transparent rounded-none border-b-2 border-transparent transition-colors"
                >
                  Availability
                </TabsTrigger>
                <TabsTrigger
                  value="unavailability"
                  className="px-6 py-4 text-sm font-medium text-gray-600 hover:text-gray-900 data-[state=active]:text-gray-900 data-[state=active]:border-b-2 data-[state=active]:border-gray-900 data-[state=active]:bg-transparent rounded-none border-b-2 border-transparent transition-colors"
                >
                  Unavailability
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="availability" className="p-0">
              <AvailabilityTab />
            </TabsContent>

            <TabsContent value="unavailability" className="p-0">
              <UnavailabilityTab />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
});

/**
 * Availability Tab - Weekly pattern scheduling
 */
const AvailabilityTab: React.FC = observer(() => {
  const store = useAvailabilityMgmtStore();

  // Mock state for the weekly pattern
  const [weeklyPattern, setWeeklyPattern] = React.useState({
    monday: { enabled: true, blocks: [{ start: "09:00", end: "12:00", duration: 30, breaks: [] }] },
    tuesday: { enabled: true, blocks: [{ start: "09:00", end: "12:00", duration: 30, breaks: [] }] },
    wednesday: { enabled: true, blocks: [{ start: "09:00", end: "12:00", duration: 30, breaks: [] }] },
    thursday: { enabled: true, blocks: [{ start: "09:00", end: "12:00", duration: 30, breaks: [] }] },
    friday: { enabled: true, blocks: [{ start: "09:00", end: "12:00", duration: 30, breaks: [] }] },
    saturday: { enabled: false, blocks: [], breaks: [] },
    sunday: { enabled: false, blocks: [], breaks: [] },
  });

  const [recurrence, setRecurrence] = React.useState({
    repeatsWeekly: true,
    startDate: "",
    endDate: "",
  });

  const daysOfWeek = [
    { key: 'monday', label: 'Mon' },
    { key: 'tuesday', label: 'Tue' },
    { key: 'wednesday', label: 'Wed' },
    { key: 'thursday', label: 'Thu' },
    { key: 'friday', label: 'Fri' },
    { key: 'saturday', label: 'Sat' },
    { key: 'sunday', label: 'Sun' },
  ];

  const toggleDay = (dayKey: string) => {
    setWeeklyPattern(prev => ({
      ...prev,
      [dayKey]: {
        ...prev[dayKey as keyof typeof prev],
        enabled: !prev[dayKey as keyof typeof prev].enabled
      }
    }));
  };

  const addTimeBlock = (dayKey: string) => {
    setWeeklyPattern(prev => ({
      ...prev,
      [dayKey]: {
        ...prev[dayKey as keyof typeof prev],
        blocks: [
          ...prev[dayKey as keyof typeof prev].blocks,
          { start: "09:00", end: "17:00", duration: 30, breaks: [] }
        ]
      }
    }));
  };

  const removeTimeBlock = (dayKey: string, blockIndex: number) => {
    setWeeklyPattern(prev => ({
      ...prev,
      [dayKey]: {
        ...prev[dayKey as keyof typeof prev],
        blocks: prev[dayKey as keyof typeof prev].blocks.filter((_, i) => i !== blockIndex)
      }
    }));
  };

  return (
    <div className="p-8 space-y-8">
      {/* Section A: Weekly Pattern */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-light text-gray-900">Weekly Pattern</h2>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <span>Configure your regular weekly schedule</span>
          </div>
        </div>

        {/* Day toggles */}
        <div className="flex flex-wrap gap-2">
          {daysOfWeek.map((day) => (
            <button
              key={day.key}
              onClick={() => toggleDay(day.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                weeklyPattern[day.key as keyof typeof weeklyPattern].enabled
                  ? 'bg-gray-900 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {day.label}
            </button>
          ))}
        </div>

        {/* Time blocks for each enabled day */}
        <div className="space-y-4">
          {daysOfWeek.map((day) => {
            const dayData = weeklyPattern[day.key as keyof typeof weeklyPattern];
            if (!dayData.enabled) return null;

            return (
              <div key={day.key} className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">{day.label}</h3>
                  <button
                    onClick={() => addTimeBlock(day.key)}
                    className="px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-white rounded-lg transition-colors"
                  >
                    + Add time block
                  </button>
                </div>

                <div className="space-y-3">
                  {dayData.blocks.map((block, blockIndex) => (
                    <TimeBlockRow
                      key={blockIndex}
                      block={block}
                      onRemove={() => removeTimeBlock(day.key, blockIndex)}
                    />
                  ))}

                  {dayData.blocks.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                        <span className="text-gray-400 text-lg">+</span>
                      </div>
                      <p className="text-sm">No availability yet. Add your first time block.</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Section B: Recurrence & Window */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-light text-gray-900">Recurrence & Window</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="flex items-center space-x-3 cursor-pointer">
              <div className={`w-4 h-4 rounded border-2 transition-colors ${
                recurrence.repeatsWeekly ? 'bg-gray-900 border-gray-900' : 'border-gray-300'
              }`}>
                {recurrence.repeatsWeekly && (
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                  </div>
                )}
              </div>
              <input
                type="checkbox"
                checked={recurrence.repeatsWeekly}
                onChange={(e) => setRecurrence(prev => ({ ...prev, repeatsWeekly: e.target.checked }))}
                className="sr-only"
              />
              <span className="text-sm font-medium text-gray-700">Repeats weekly</span>
            </label>
            <p className="text-xs text-gray-500 ml-7">This pattern repeats every week automatically</p>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Effective dates</label>
            <div className="flex items-center space-x-3">
              <input
                type="date"
                value={recurrence.startDate}
                onChange={(e) => setRecurrence(prev => ({ ...prev, startDate: e.target.value }))}
                className="flex-1 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-colors"
                placeholder="Start date"
              />
              <span className="text-gray-400 text-sm">→</span>
              <input
                type="date"
                value={recurrence.endDate}
                onChange={(e) => setRecurrence(prev => ({ ...prev, endDate: e.target.value }))}
                className="flex-1 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-colors"
                placeholder="End date (optional)"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Section C: Preview */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-light text-gray-900">Preview</h2>
        </div>
        <SchedulePreview weeklyPattern={weeklyPattern} />
      </div>
    </div>
  );
});

/**
 * Time Block Row Component
 */
interface TimeBlockRowProps {
  block: {
    start: string;
    end: string;
    duration: number;
    breaks: Array<{ start: string; end: string }>;
  };
  onRemove: () => void;
}

const TimeBlockRow: React.FC<TimeBlockRowProps> = ({ block, onRemove }) => {
  const [showBreaks, setShowBreaks] = React.useState(false);

  const addBreak = () => {
    // TODO: Add break logic
    setShowBreaks(true);
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-4 flex-1">
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-gray-700">From</span>
            <input
              type="time"
              value={block.start}
              className="px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-colors"
            />
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-gray-700">to</span>
            <input
              type="time"
              value={block.end}
              className="px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-colors"
            />
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-gray-700">Duration</span>
            <select
              value={block.duration}
              className="px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-colors"
            >
              <option value={5}>5 min</option>
              <option value={10}>10 min</option>
              <option value={15}>15 min</option>
              <option value={20}>20 min</option>
              <option value={30}>30 min</option>
              <option value={45}>45 min</option>
              <option value={60}>60 min</option>
            </select>
          </div>
        </div>
        <button
          onClick={onRemove}
          className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          title="Remove time block"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="flex items-center justify-between">
        <button
          onClick={addBreak}
          className="text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 px-2 py-1 rounded-lg transition-colors"
        >
          + Add break
        </button>
        <span className="text-xs text-gray-500">
          Use breaks for lunch or meetings within a block.
        </span>
      </div>

      {showBreaks && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="text-sm font-medium text-gray-700 mb-3">Breaks:</div>
          <div className="flex items-center space-x-3">
            <input
              type="time"
              placeholder="Break start"
              className="px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-colors"
            />
            <span className="text-gray-400 text-sm">→</span>
            <input
              type="time"
              placeholder="Break end"
              className="px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-colors"
            />
            <button className="text-gray-400 hover:text-gray-600 p-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * Schedule Preview Component
 */
interface SchedulePreviewProps {
  weeklyPattern: any;
}

const SchedulePreview: React.FC<SchedulePreviewProps> = ({ weeklyPattern }) => {
  const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <h3 className="text-sm font-medium text-gray-900">Week View</h3>
          <div className="flex items-center space-x-2">
            <button className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <span className="text-sm text-gray-600 font-medium">This Week</span>
            <button className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-3">
        {daysOfWeek.map((day, index) => {
          const dayKey = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'][index];
          const dayData = weeklyPattern[dayKey];

          return (
            <div key={day} className="bg-gray-50 rounded-lg p-3 min-h-32 border border-gray-200">
              <div className="text-xs font-medium text-gray-700 mb-3 text-center">{day}</div>
              <div className="space-y-2">
                {dayData.enabled && dayData.blocks.map((block: any, blockIndex: number) => (
                  <div key={blockIndex} className="bg-green-50 text-green-700 text-xs px-2 py-1.5 rounded-md border border-green-200 text-center">
                    {block.start}–{block.end}
                  </div>
                ))}
                {!dayData.enabled && (
                  <div className="bg-gray-100 text-gray-500 text-xs px-2 py-1.5 rounded-md border border-gray-200 text-center">
                    Unavailable
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-center space-x-6 text-xs">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-green-50 border border-green-200 rounded"></div>
          <span className="text-gray-600">Available</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-gray-100 border border-gray-200 rounded"></div>
          <span className="text-gray-600">Break</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-gray-100 border border-gray-200 rounded"></div>
          <span className="text-gray-600">Unavailable</span>
        </div>
      </div>
    </div>
  );
};

/**
 * Unavailability Exceptions Tab
 */
const UnavailabilityTab: React.FC = observer(() => {
  const store = useAvailabilityMgmtStore();

  // Mock state for exceptions
  const [exceptions, setExceptions] = React.useState([
    {
      id: 1,
      type: 'full-day',
      date: '2025-10-15',
      startTime: '',
      endTime: '',
      recurrence: 'none',
      reason: 'Medical appointment',
      status: 'active'
    },
    {
      id: 2,
      type: 'partial',
      date: '2025-10-20',
      startTime: '14:00',
      endTime: '17:00',
      recurrence: 'none',
      reason: 'Conference',
      status: 'active'
    }
  ]);

  const [newException, setNewException] = React.useState({
    type: 'full-day' as 'full-day' | 'partial',
    date: '',
    dateRange: { start: '', end: '' },
    startTime: '',
    endTime: '',
    recurrence: 'none' as 'none' | 'yearly',
    reason: ''
  });

  const addException = () => {
    const exception = {
      id: Date.now(),
      type: newException.type,
      date: newException.date,
      startTime: newException.startTime,
      endTime: newException.endTime,
      recurrence: newException.recurrence,
      reason: newException.reason,
      status: 'active' as const
    };
    setExceptions([...exceptions, exception]);
    setNewException({
      type: 'full-day',
      date: '',
      dateRange: { start: '', end: '' },
      startTime: '',
      endTime: '',
      recurrence: 'none',
      reason: ''
    });
  };

  const removeException = (id: number) => {
    setExceptions(exceptions.filter(exc => exc.id !== id));
  };

  return (
    <div className="p-8 space-y-8">
      {/* Section A: Add Exception */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-light text-gray-900">Add Exception</h2>
          <div className="text-sm text-gray-500">Block specific dates or times</div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Exception type</label>
            <select
              value={newException.type}
              onChange={(e) => setNewException(prev => ({ ...prev, type: e.target.value as 'full-day' | 'partial' }))}
              className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-colors"
            >
              <option value="full-day">Full day</option>
              <option value="partial">Partial hours</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Date</label>
            <input
              type="date"
              value={newException.date}
              onChange={(e) => setNewException(prev => ({ ...prev, date: e.target.value }))}
              className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-colors"
            />
          </div>

          {newException.type === 'partial' && (
            <>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Start time</label>
                <input
                  type="time"
                  value={newException.startTime}
                  onChange={(e) => setNewException(prev => ({ ...prev, startTime: e.target.value }))}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-colors"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">End time</label>
                <input
                  type="time"
                  value={newException.endTime}
                  onChange={(e) => setNewException(prev => ({ ...prev, endTime: e.target.value }))}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-colors"
                />
              </div>
            </>
          )}

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Recurrence</label>
            <select
              value={newException.recurrence}
              onChange={(e) => setNewException(prev => ({ ...prev, recurrence: e.target.value as 'none' | 'yearly' }))}
              className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-colors"
            >
              <option value="none">None</option>
              <option value="yearly">Yearly</option>
            </select>
          </div>

          <div className="md:col-span-2 lg:col-span-3 space-y-2">
            <label className="block text-sm font-medium text-gray-700">Reason</label>
            <input
              type="text"
              value={newException.reason}
              onChange={(e) => setNewException(prev => ({ ...prev, reason: e.target.value }))}
              placeholder="e.g., Vacation, Sick leave, Conference"
              className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-colors"
            />
          </div>
        </div>

        <button
          onClick={addException}
          className="px-4 py-2 text-sm font-medium bg-gray-900 text-white hover:bg-gray-800 rounded-lg transition-colors"
        >
          Add exception
        </button>
      </div>

      {/* Section B: Exceptions List */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-light text-gray-900">Exceptions</h2>
            <div className="text-sm text-gray-500">{exceptions.length} total</div>
          </div>
        </div>

        {exceptions.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-sm font-medium text-gray-900 mb-1">No exceptions added</h3>
            <p className="text-sm text-gray-500">Use this to block time for vacations or holidays.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Recurs
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Reason
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {exceptions.map((exception) => (
                  <tr key={exception.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {exception.date}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {exception.type === 'partial' ? `${exception.startTime} – ${exception.endTime}` : 'All day'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {exception.type === 'full-day' ? 'Full day' : 'Partial'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {exception.recurrence === 'yearly' ? 'Yearly' : 'None'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {exception.reason}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-green-50 text-green-700 border border-green-200">
                        {exception.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button className="text-gray-600 hover:text-gray-900 mr-4">Edit</button>
                      <button
                        onClick={() => removeException(exception.id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Section C: Preview */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-light text-gray-900">Preview</h2>
        </div>
        <UnavailabilityPreview exceptions={exceptions} />
      </div>
    </div>
  );
});

/**
 * Unavailability Preview Component
 */
interface UnavailabilityPreviewProps {
  exceptions: Array<{
    id: number;
    type: string;
    date: string;
    startTime: string;
    endTime: string;
    recurrence: string;
    reason: string;
    status: string;
  }>;
}

const UnavailabilityPreview: React.FC<UnavailabilityPreviewProps> = ({ exceptions }) => {
  const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <h3 className="text-sm font-medium text-gray-900">Calendar Overlay</h3>
          <div className="flex items-center space-x-2">
            <button className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <span className="text-sm text-gray-600 font-medium">This Week</span>
            <button className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-3">
        {daysOfWeek.map((day, index) => {
          const dayExceptions = exceptions.filter(exc => {
            // Simple date matching - in real app would be more sophisticated
            const exceptionDate = new Date(exc.date);
            const dayOfWeek = exceptionDate.getDay();
            return dayOfWeek === (index === 6 ? 0 : index + 1); // Adjust for Sunday = 0
          });

          return (
            <div key={day} className="bg-gray-50 rounded-lg p-3 min-h-32 border border-gray-200 relative">
              <div className="text-xs font-medium text-gray-700 mb-3 text-center">{day}</div>
              <div className="space-y-2">
                {/* Base availability would go here */}
                <div className="bg-green-50 text-green-700 text-xs px-2 py-1.5 rounded-md border border-green-200 text-center">
                  9:00–17:00
                </div>
              </div>

              {/* Exception overlay */}
              {dayExceptions.map((exc) => (
                <div
                  key={exc.id}
                  className="absolute inset-0 bg-red-50 bg-opacity-90 flex items-center justify-center rounded-lg border-2 border-red-200"
                >
                  <div className="text-red-700 text-xs font-medium text-center p-2">
                    {exc.type === 'full-day' ? 'Unavailable' : `${exc.startTime}–${exc.endTime}`}
                    <br />
                    <span className="text-xs opacity-75">{exc.reason}</span>
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-center space-x-6 text-xs">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-green-50 border border-green-200 rounded"></div>
          <span className="text-gray-600">Available</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-red-50 border border-red-200 rounded"></div>
          <span className="text-gray-600">Unavailable (exception)</span>
        </div>
      </div>
    </div>
  );
};