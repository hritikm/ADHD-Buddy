package com.adhdbuddy

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Slider
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp

enum class AppTab(val label: String) {
    PLANNING("Planning Hub"),
    EXECUTION("Execution Tools"),
    SUPPORT("Support")
}

enum class Priority(val label: String, val color: Color) {
    LOW("Low", Color(0xFFB8E1C6)),
    MEDIUM("Medium", Color(0xFFF5DE9E)),
    HIGH("High", Color(0xFFF7B1B1))
}

data class PlannerTask(
    val id: Int,
    val title: String,
    val forTomorrow: Boolean,
    val priority: Priority,
    var completed: Boolean = false
)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            MaterialTheme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = Color(0xFFF2F7F8)
                ) {
                    AdhdBuddyApp()
                }
            }
        }
    }
}

@Composable
fun AdhdBuddyApp() {
    var selectedTab by rememberSaveable { mutableStateOf(AppTab.EXECUTION) }

    Scaffold(
        bottomBar = {
            NavigationBar {
                AppTab.entries.forEach { tab ->
                    NavigationBarItem(
                        selected = selectedTab == tab,
                        onClick = { selectedTab = tab },
                        label = { Text(tab.label) },
                        icon = { Spacer(Modifier.size(0.dp)) }
                    )
                }
            }
        }
    ) { innerPadding ->
        when (selectedTab) {
            AppTab.PLANNING -> PlanningHubScreen(innerPadding)
            AppTab.EXECUTION -> ExecutionToolsScreen(innerPadding) { targetTab -> selectedTab = targetTab }
            AppTab.SUPPORT -> SupportScreen(innerPadding)
        }
    }
}

@Composable
fun PlanningHubScreen(innerPadding: PaddingValues) {
    val tasks = remember { mutableStateListOf<PlannerTask>() }
    var taskTitle by rememberSaveable { mutableStateOf("") }
    var tomorrow by rememberSaveable { mutableStateOf(false) }
    var priority by rememberSaveable { mutableStateOf(Priority.MEDIUM) }
    var showReview by rememberSaveable { mutableStateOf(false) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(innerPadding)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text("Daily Planner", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
        OutlinedTextField(
            value = taskTitle,
            onValueChange = { taskTitle = it },
            modifier = Modifier.fillMaxWidth(),
            label = { Text("Add task") }
        )

        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            OutlinedButton(onClick = { tomorrow = false }) { Text("Today") }
            OutlinedButton(onClick = { tomorrow = true }) { Text("Tomorrow") }
        }

        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Priority.entries.forEach {
                OutlinedButton(onClick = { priority = it }) { Text(it.label) }
            }
        }

        Button(
            onClick = {
                if (taskTitle.isNotBlank()) {
                    tasks.add(
                        PlannerTask(
                            id = tasks.size + 1,
                            title = taskTitle.trim(),
                            forTomorrow = tomorrow,
                            priority = priority
                        )
                    )
                    taskTitle = ""
                }
            },
            modifier = Modifier.fillMaxWidth()
        ) { Text("Add Task") }

        Button(onClick = { showReview = true }, modifier = Modifier.fillMaxWidth()) { Text("End of Day Review") }

        if (showReview) {
            val unfinishedToday = tasks.filter { !it.completed && !it.forTomorrow }
            Card(colors = CardDefaults.cardColors(containerColor = Color(0xFFE7F1F3))) {
                Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("Review today and plan tomorrow", fontWeight = FontWeight.SemiBold)
                    Text("Unfinished today: ${unfinishedToday.size}")
                    Button(onClick = {
                        unfinishedToday.forEach { task ->
                            tasks.remove(task)
                            tasks.add(task.copy(forTomorrow = true))
                        }
                    }) {
                        Text("Carry unfinished to tomorrow")
                    }
                }
            }
        }

        LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            items(tasks, key = { it.id }) { task ->
                Card(colors = CardDefaults.cardColors(containerColor = task.priority.color)) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(12.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Checkbox(
                            checked = task.completed,
                            onCheckedChange = { checked ->
                                val idx = tasks.indexOf(task)
                                tasks[idx] = task.copy(completed = checked)
                            }
                        )
                        Column {
                            Text(task.title, fontWeight = FontWeight.Medium)
                            Text(if (task.forTomorrow) "Tomorrow" else "Today")
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun ExecutionToolsScreen(innerPadding: PaddingValues, jumpTo: (AppTab) -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(innerPadding)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text("Execution Tools", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)

        LargeStateButton("PLAN MY DAY") { jumpTo(AppTab.PLANNING) }
        LargeStateButton("START A TASK") {}
        LargeStateButton("I'M OVERWHELMED") { jumpTo(AppTab.SUPPORT) }

        StepTimerCard()
        VisualizerCard()
    }
}

@Composable
private fun LargeStateButton(text: String, onClick: () -> Unit) {
    Button(
        onClick = onClick,
        modifier = Modifier
            .fillMaxWidth()
            .height(58.dp),
        shape = RoundedCornerShape(16.dp)
    ) {
        Text(text, fontWeight = FontWeight.Bold)
    }
}

@Composable
fun StepTimerCard() {
    var taskName by rememberSaveable { mutableStateOf("") }
    var stepText by rememberSaveable { mutableStateOf("") }
    val steps = remember { mutableStateListOf<String>() }
    var runningIndex by rememberSaveable { mutableStateOf(-1) }
    var noPhoneMode by rememberSaveable { mutableStateOf(false) }

    Card(colors = CardDefaults.cardColors(containerColor = Color(0xFFFFFFFF))) {
        Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("Step Timer", fontWeight = FontWeight.Bold)
            OutlinedTextField(
                value = taskName,
                onValueChange = { taskName = it },
                modifier = Modifier.fillMaxWidth(),
                label = { Text("Task name") }
            )
            OutlinedTextField(
                value = stepText,
                onValueChange = { stepText = it },
                modifier = Modifier.fillMaxWidth(),
                label = { Text("Add step") }
            )
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Button(onClick = {
                    if (stepText.isNotBlank()) {
                        steps.add(stepText)
                        stepText = ""
                    }
                }) { Text("Add") }
                OutlinedButton(onClick = { noPhoneMode = !noPhoneMode }) {
                    Text(if (noPhoneMode) "No Phone Mode On" else "Phone Mode")
                }
            }
            Button(
                onClick = { if (steps.isNotEmpty()) runningIndex = 0 },
                modifier = Modifier.fillMaxWidth()
            ) {
                Text("Start Sequential Timer")
            }
            if (runningIndex >= 0) {
                Text("Current step: ${steps[runningIndex]}")
                Text(if (noPhoneMode) "Timer runs when phone is face down." else "Timer runs with notifications.")
                Button(onClick = {
                    runningIndex += 1
                    if (runningIndex > steps.lastIndex) runningIndex = -1
                }) {
                    Text("Complete Step")
                }
            }
        }
    }
}

@Composable
fun VisualizerCard() {
    var task by rememberSaveable { mutableStateOf("") }
    var step by rememberSaveable { mutableStateOf("") }
    val flow = remember { mutableStateListOf<Pair<String, Boolean>>() }

    Card(colors = CardDefaults.cardColors(containerColor = Color(0xFFFFFFFF))) {
        Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("Visualizer", fontWeight = FontWeight.Bold)
            OutlinedTextField(
                value = task,
                onValueChange = { task = it },
                modifier = Modifier.fillMaxWidth(),
                label = { Text("Task") }
            )
            OutlinedTextField(
                value = step,
                onValueChange = { step = it },
                modifier = Modifier.fillMaxWidth(),
                label = { Text("Step") }
            )
            Button(onClick = {
                if (step.isNotBlank()) {
                    flow.add(step to false)
                    step = ""
                }
            }) { Text("Add Step") }

            Text("${task.ifBlank { "Your task" }} flow", fontWeight = FontWeight.SemiBold)
            flow.forEachIndexed { index, pair ->
                val (label, done) = pair
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Checkbox(checked = done, onCheckedChange = { checked -> flow[index] = label to checked })
                    Text(if (done) "✓ $label" else label)
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SupportScreen(innerPadding: PaddingValues) {
    var duration by rememberSaveable { mutableStateOf(2f) }
    var musicEnabled by rememberSaveable { mutableStateOf(false) }

    val transition = rememberInfiniteTransition(label = "breathing")
    val scale by transition.animateFloat(
        initialValue = 0.75f,
        targetValue = 1.15f,
        animationSpec = infiniteRepeatable(
            animation = tween(4000),
            repeatMode = RepeatMode.Reverse
        ),
        label = "circle"
    )

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(innerPadding)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text("Support", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
        Text("Guided Breathing")

        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(220.dp),
            contentAlignment = Alignment.Center
        ) {
            Box(
                modifier = Modifier
                    .size(150.dp)
                    .scale(scale)
                    .background(Color(0xFFBFE7E9), shape = RoundedCornerShape(100.dp))
            )
            Text("Inhale / Exhale")
        }

        Text("Duration: ${duration.toInt()} minutes")
        Slider(
            value = duration,
            onValueChange = { duration = it.coerceIn(2f, 10f) },
            steps = 1,
            valueRange = 2f..10f
        )

        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            listOf(2, 5, 10).forEach { preset ->
                OutlinedButton(onClick = { duration = preset.toFloat() }) { Text("$preset min") }
            }
        }

        OutlinedButton(onClick = { musicEnabled = !musicEnabled }, modifier = Modifier.fillMaxWidth()) {
            Text(if (musicEnabled) "Soft Music: On" else "Soft Music: Off")
        }
        Text("Keep breathing. You are safe. Small steps count.")
    }
}
