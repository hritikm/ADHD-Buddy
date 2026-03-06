import React, { useMemo, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Switch,
} from 'react-native';

const TABS = {
  PLANNING: 'Planning Hub',
  EXECUTION: 'Execution Tools',
  SUPPORT: 'Support',
};

const PRIORITY_COLORS = {
  low: '#7CB9A8',
  medium: '#EFB366',
  high: '#E67F83',
};

const STATE_BUTTONS = [
  { label: 'PLAN MY DAY', tab: TABS.PLANNING },
  { label: 'START A TASK', tab: TABS.EXECUTION },
  { label: "I'M OVERWHELMED", tab: TABS.SUPPORT },
];

const breathingOptions = [2, 5, 10];

export default function App() {
  const [activeTab, setActiveTab] = useState(TABS.EXECUTION);

  const [plannerInput, setPlannerInput] = useState('');
  const [plannerDay, setPlannerDay] = useState('today');
  const [priority, setPriority] = useState('medium');
  const [plannerTasks, setPlannerTasks] = useState([]);

  const [stepTask, setStepTask] = useState('');
  const [stepNameInput, setStepNameInput] = useState('');
  const [stepMinutesInput, setStepMinutesInput] = useState('10');
  const [stepMode, setStepMode] = useState('phone');
  const [steps, setSteps] = useState([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  const [visualTask, setVisualTask] = useState('');
  const [visualStepInput, setVisualStepInput] = useState('');
  const [visualSteps, setVisualSteps] = useState([]);

  const [breathingMinutes, setBreathingMinutes] = useState(2);
  const [musicEnabled, setMusicEnabled] = useState(false);

  const todayTasks = useMemo(
    () => plannerTasks.filter((task) => task.day === 'today'),
    [plannerTasks]
  );

  const tomorrowTasks = useMemo(
    () => plannerTasks.filter((task) => task.day === 'tomorrow'),
    [plannerTasks]
  );

  const addPlannerTask = () => {
    if (!plannerInput.trim()) return;
    setPlannerTasks((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        title: plannerInput.trim(),
        day: plannerDay,
        priority,
        done: false,
      },
    ]);
    setPlannerInput('');
  };

  const togglePlannerDone = (id) => {
    setPlannerTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task
      )
    );
  };

  const carryForwardUnfinished = () => {
    setPlannerTasks((prev) =>
      prev.map((task) =>
        task.day === 'today' && !task.done ? { ...task, day: 'tomorrow' } : task
      )
    );
  };

  const addStepTimerStep = () => {
    if (!stepNameInput.trim()) return;
    const minutes = Number(stepMinutesInput) || 0;
    setSteps((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${prev.length}`,
        name: stepNameInput.trim(),
        minutes,
        mode: stepMode,
        done: false,
      },
    ]);
    setStepNameInput('');
    setStepMinutesInput('10');
  };

  const completeCurrentStep = () => {
    if (steps.length === 0) return;
    setSteps((prev) =>
      prev.map((step, idx) =>
        idx === currentStepIndex ? { ...step, done: true } : step
      )
    );
    setCurrentStepIndex((prev) => Math.min(prev + 1, steps.length - 1));
  };

  const addVisualStep = () => {
    if (!visualStepInput.trim()) return;
    setVisualSteps((prev) => [
      ...prev,
      { id: `${Date.now()}-${prev.length}`, label: visualStepInput.trim(), done: false },
    ]);
    setVisualStepInput('');
  };

  const toggleVisualStep = (id) => {
    setVisualSteps((prev) =>
      prev.map((step) =>
        step.id === id ? { ...step, done: !step.done } : step
      )
    );
  };

  const renderPlannerList = (title, list) => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
      {list.length === 0 ? (
        <Text style={styles.emptyText}>No tasks yet.</Text>
      ) : (
        list.map((task) => (
          <TouchableOpacity
            key={task.id}
            onPress={() => togglePlannerDone(task.id)}
            style={[styles.taskRow, task.done && styles.taskRowDone]}
          >
            <View style={styles.taskMain}>
              <Text style={[styles.taskText, task.done && styles.taskTextDone]}>{task.title}</Text>
              <Text style={styles.taskMeta}>{task.done ? 'Completed' : 'Tap to complete'}</Text>
            </View>
            <View
              style={[
                styles.priorityDot,
                { backgroundColor: PRIORITY_COLORS[task.priority] },
              ]}
            />
          </TouchableOpacity>
        ))
      )}
    </View>
  );

  const renderPlanningHub = () => (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentPad}>
      <Text style={styles.screenTitle}>Daily Planner</Text>
      <Text style={styles.screenSubtitle}>Minimal planning for today and tomorrow.</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Add a Task</Text>
        <TextInput
          style={styles.input}
          placeholder="What needs to get done?"
          placeholderTextColor="#6D7D8A"
          value={plannerInput}
          onChangeText={setPlannerInput}
        />

        <View style={styles.rowGroup}>
          <Text style={styles.label}>Day</Text>
          <View style={styles.segmentRow}>
            {['today', 'tomorrow'].map((day) => (
              <Chip
                key={day}
                active={plannerDay === day}
                onPress={() => setPlannerDay(day)}
                label={day.toUpperCase()}
              />
            ))}
          </View>
        </View>

        <View style={styles.rowGroup}>
          <Text style={styles.label}>Priority</Text>
          <View style={styles.segmentRow}>
            {['low', 'medium', 'high'].map((value) => (
              <Chip
                key={value}
                active={priority === value}
                onPress={() => setPriority(value)}
                label={value.toUpperCase()}
              />
            ))}
          </View>
        </View>

        <PrimaryButton text="Add Task" onPress={addPlannerTask} />
      </View>

      {renderPlannerList('Today', todayTasks)}
      {renderPlannerList('Tomorrow', tomorrowTasks)}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>End of Day Review</Text>
        <Text style={styles.bodyText}>
          Reflect on today, then carry unfinished tasks to tomorrow with one tap.
        </Text>
        <PrimaryButton text="Carry Unfinished to Tomorrow" onPress={carryForwardUnfinished} />
      </View>
    </ScrollView>
  );

  const renderExecutionTools = () => {
    const activeStep = steps[currentStepIndex];

    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.contentPad}>
        <Text style={styles.screenTitle}>Execution Tools</Text>
        <Text style={styles.screenSubtitle}>Start quickly and keep momentum.</Text>

        <View style={styles.stateButtonsWrap}>
          {STATE_BUTTONS.map((button) => (
            <PrimaryButton
              key={button.label}
              text={button.label}
              onPress={() => setActiveTab(button.tab)}
            />
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Step Timer</Text>
          <TextInput
            style={styles.input}
            placeholder="Task name"
            placeholderTextColor="#6D7D8A"
            value={stepTask}
            onChangeText={setStepTask}
          />
          <TextInput
            style={styles.input}
            placeholder="Step name"
            placeholderTextColor="#6D7D8A"
            value={stepNameInput}
            onChangeText={setStepNameInput}
          />
          <TextInput
            style={styles.input}
            placeholder="Minutes"
            placeholderTextColor="#6D7D8A"
            keyboardType="number-pad"
            value={stepMinutesInput}
            onChangeText={setStepMinutesInput}
          />

          <View style={styles.segmentRow}>
            <Chip
              label="PHONE MODE"
              active={stepMode === 'phone'}
              onPress={() => setStepMode('phone')}
            />
            <Chip
              label="NO PHONE MODE"
              active={stepMode === 'no-phone'}
              onPress={() => setStepMode('no-phone')}
            />
          </View>

          <PrimaryButton text="Add Step" onPress={addStepTimerStep} />

          {steps.length > 0 && (
            <View style={styles.stepListWrap}>
              <Text style={styles.label}>Task: {stepTask || 'Untitled task'}</Text>
              {steps.map((step, idx) => (
                <View
                  key={step.id}
                  style={[
                    styles.stepRow,
                    idx === currentStepIndex && !step.done && styles.stepRowActive,
                  ]}
                >
                  <Text style={[styles.taskText, step.done && styles.taskTextDone]}>
                    {idx + 1}. {step.name} • {step.minutes} min •{' '}
                    {step.mode === 'phone' ? 'Phone Mode' : 'No Phone Mode'}
                  </Text>
                </View>
              ))}
              <Text style={styles.bodyText}>
                {activeStep
                  ? `Now: ${activeStep.name}`
                  : 'All steps complete. Great work!'}
              </Text>
              <PrimaryButton text="Complete Current Step" onPress={completeCurrentStep} />
            </View>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Visualizer</Text>
          <TextInput
            style={styles.input}
            placeholder="Task to visualize"
            placeholderTextColor="#6D7D8A"
            value={visualTask}
            onChangeText={setVisualTask}
          />
          <TextInput
            style={styles.input}
            placeholder="Add a small next step"
            placeholderTextColor="#6D7D8A"
            value={visualStepInput}
            onChangeText={setVisualStepInput}
          />
          <PrimaryButton text="Add Visual Step" onPress={addVisualStep} />

          {visualSteps.length > 0 && (
            <View style={styles.stepListWrap}>
              <Text style={styles.label}>Task: {visualTask || 'Untitled task'}</Text>
              {visualSteps.map((step) => (
                <TouchableOpacity
                  key={step.id}
                  onPress={() => toggleVisualStep(step.id)}
                  style={styles.visualRow}
                >
                  <Text style={[styles.taskText, step.done && styles.taskTextDone]}>
                    {step.done ? '✓' : '○'} {step.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    );
  };

  const renderSupport = () => (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentPad}>
      <Text style={styles.screenTitle}>Support</Text>
      <Text style={styles.screenSubtitle}>Calm your nervous system and reset.</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Guided Breathing</Text>
        <View style={styles.breathingCircle}>
          <Text style={styles.breathingText}>Inhale • Exhale</Text>
        </View>

        <Text style={styles.label}>Duration</Text>
        <View style={styles.segmentRow}>
          {breathingOptions.map((minutes) => (
            <Chip
              key={minutes}
              label={`${minutes} MIN`}
              active={breathingMinutes === minutes}
              onPress={() => setBreathingMinutes(minutes)}
            />
          ))}
        </View>

        <View style={styles.switchRow}>
          <Text style={styles.label}>Soft Background Music</Text>
          <Switch
            value={musicEnabled}
            onValueChange={setMusicEnabled}
            trackColor={{ false: '#BFD0DD', true: '#95C8C2' }}
          />
        </View>

        <PrimaryButton text={`Start ${breathingMinutes}-Minute Session`} onPress={() => {}} />
        <Text style={styles.bodyText}>
          Follow the circle animation and breathe slowly. Music is {musicEnabled ? 'on' : 'off'}.
        </Text>
      </View>
    </ScrollView>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      {activeTab === TABS.PLANNING && renderPlanningHub()}
      {activeTab === TABS.EXECUTION && renderExecutionTools()}
      {activeTab === TABS.SUPPORT && renderSupport()}

      <View style={styles.tabBar}>
        {Object.values(TABS).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tabButton, activeTab === tab && styles.tabButtonActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

function PrimaryButton({ text, onPress }) {
  return (
    <TouchableOpacity style={styles.primaryButton} onPress={onPress}>
      <Text style={styles.primaryButtonText}>{text}</Text>
    </TouchableOpacity>
  );
}

function Chip({ label, active, onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.chip, active && styles.chipActive]}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#EEF4F8',
  },
  container: {
    flex: 1,
  },
  contentPad: {
    padding: 16,
    paddingBottom: 110,
    gap: 12,
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#21303C',
  },
  screenSubtitle: {
    fontSize: 15,
    color: '#4E6272',
    marginTop: 4,
    marginBottom: 8,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: '#D8E1E8',
    gap: 10,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#263846',
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBD9E2',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 16,
    color: '#20313B',
    backgroundColor: '#FAFCFE',
  },
  primaryButton: {
    backgroundColor: '#5B8FA8',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 14,
    alignItems: 'center',
    marginTop: 2,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  rowGroup: {
    gap: 6,
  },
  segmentRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#C8D5DE',
    paddingHorizontal: 12,
    paddingVertical: 7,
    backgroundColor: '#F7FBFD',
  },
  chipActive: {
    backgroundColor: '#5B8FA8',
    borderColor: '#5B8FA8',
  },
  chipText: {
    color: '#496174',
    fontWeight: '600',
    fontSize: 13,
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3D5463',
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F6FAFC',
    borderRadius: 14,
    padding: 12,
  },
  taskRowDone: {
    opacity: 0.8,
  },
  taskMain: {
    flex: 1,
    paddingRight: 10,
  },
  taskText: {
    fontSize: 16,
    color: '#263845',
  },
  taskTextDone: {
    textDecorationLine: 'line-through',
    color: '#7A8B99',
  },
  taskMeta: {
    marginTop: 4,
    color: '#68808F',
    fontSize: 12,
  },
  priorityDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  bodyText: {
    color: '#4E6272',
    fontSize: 14,
    lineHeight: 20,
  },
  emptyText: {
    color: '#7D8E9B',
    fontSize: 14,
  },
  stateButtonsWrap: {
    gap: 10,
  },
  stepListWrap: {
    marginTop: 6,
    gap: 8,
  },
  stepRow: {
    padding: 10,
    borderRadius: 12,
    backgroundColor: '#F5FAFD',
  },
  stepRowActive: {
    borderWidth: 2,
    borderColor: '#84AFC5',
  },
  visualRow: {
    backgroundColor: '#F4FAFD',
    borderRadius: 12,
    padding: 10,
  },
  breathingCircle: {
    width: 180,
    height: 180,
    borderRadius: 90,
    alignSelf: 'center',
    backgroundColor: '#D9EEF3',
    borderWidth: 6,
    borderColor: '#B8DBE4',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
  },
  breathingText: {
    fontSize: 20,
    color: '#2B5A6B',
    fontWeight: '700',
    textAlign: 'center',
  },
  switchRow: {
    marginTop: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tabBar: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 8,
    borderWidth: 1,
    borderColor: '#D0DCE4',
    gap: 8,
  },
  tabButton: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 11,
    alignItems: 'center',
  },
  tabButtonActive: {
    backgroundColor: '#5B8FA8',
  },
  tabText: {
    fontSize: 13,
    color: '#567084',
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
});
