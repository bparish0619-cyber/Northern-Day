import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '../components/Screen';
import { Text } from '../components/Text';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Icon } from '../components/Icons';
import { TextField } from '../components/controls';
import { SUBJECT_SWATCHES, useTheme } from '../theme';
import { useStudy } from '../lib/store/study';
import { addDaysISO, todayISO } from '../lib/types';
import { useToast } from '../components/Toast';

export default function SubjectsScreen() {
  const t = useTheme();
  const c = t.colors;
  const router = useRouter();
  const toast = useToast();

  const subjects = useStudy((s) => s.subjects);
  const exams = useStudy((s) => s.exams);
  const examTopics = useStudy((s) => s.examTopics);
  const addSubject = useStudy((s) => s.addSubject);
  const removeSubject = useStudy((s) => s.removeSubject);
  const addExam = useStudy((s) => s.addExam);
  const removeExam = useStudy((s) => s.removeExam);
  const addExamTopic = useStudy((s) => s.addExamTopic);
  const toggleExamTopic = useStudy((s) => s.toggleExamTopic);
  const removeExamTopic = useStudy((s) => s.removeExamTopic);

  const [subjName, setSubjName] = useState('');
  const [subjCode, setSubjCode] = useState('');
  const [subjColor, setSubjColor] = useState<string>(SUBJECT_SWATCHES[0]);

  const [examTitle, setExamTitle] = useState('');
  const [examDate, setExamDate] = useState(addDaysISO(todayISO(), 7));
  const [examSubjId, setExamSubjId] = useState<string | null>(null);
  const [topicInputs, setTopicInputs] = useState<Record<string, string>>({});

  return (
    <Screen padBottom={48}>
      <Pressable accessibilityRole="button" onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44 }}>
        <Icon name="chevronLeft" size={20} color={c.sub} />
        <Text variant="bodyBold" color={c.sub}>Back</Text>
      </Pressable>

      <Text variant="display" style={{ marginTop: 4 }}>Subjects & Exams</Text>
      <Text variant="body" color={c.sub} style={{ marginTop: 4 }}>
        Track courses and break upcoming exams into preparation topics for the 7-day auto-scheduler.
      </Text>

      {/* Add Subject */}
      <Text variant="title" style={{ marginTop: t.spacing.xl }}>Subjects</Text>
      <Card style={{ marginTop: t.spacing.sm, gap: 10 }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TextField value={subjName} onChangeText={setSubjName} placeholder="Subject name (e.g., Biology)" style={{ flex: 2 }} />
          <TextField value={subjCode} onChangeText={setSubjCode} placeholder="Code" style={{ flex: 1 }} />
        </View>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {SUBJECT_SWATCHES.map((sw) => (
            <Pressable
              key={sw}
              onPress={() => setSubjColor(sw)}
              style={{
                width: 28,
                height: 28,
                borderRadius: 14,
                backgroundColor: sw,
                borderWidth: subjColor === sw ? 3 : 0,
                borderColor: c.ink,
              }}
            />
          ))}
        </View>
        <Button
          title="Add subject"
          icon="plus"
          compact
          disabled={subjName.trim().length < 2}
          onPress={() => {
            const created = addSubject({ name: subjName, code: subjCode, color: subjColor });
            if (!examSubjId) setExamSubjId(created.id);
            setSubjName('');
            setSubjCode('');
            toast.show({ message: `Added ${created.name}.` });
          }}
        />
      </Card>

      {subjects.length > 0 && (
        <View style={{ gap: 8, marginTop: t.spacing.sm }}>
          {subjects.map((sub) => (
            <Card key={sub.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: t.spacing.md }}>
              <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: sub.color }} />
              <View style={{ flex: 1 }}>
                <Text variant="cardTitle">{sub.name}</Text>
                {!!sub.code && <Text variant="caption" color={c.sub}>{sub.code}</Text>}
              </View>
              <Pressable onPress={() => removeSubject(sub.id)} hitSlop={8}>
                <Icon name="trash" size={16} color={c.terra} />
              </Pressable>
            </Card>
          ))}
        </View>
      )}

      {/* Add Exam */}
      <Text variant="title" style={{ marginTop: t.spacing.xl }}>Exams & Deadlines</Text>
      <Card style={{ marginTop: t.spacing.sm, gap: 10 }}>
        <TextField value={examTitle} onChangeText={setExamTitle} placeholder="Exam title (e.g., Midterm)" />
        <TextField value={examDate} onChangeText={setExamDate} placeholder="YYYY-MM-DD" />
        {subjects.length > 0 && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {subjects.map((sub) => {
              const active = examSubjId === sub.id;
              return (
                <Pressable
                  key={sub.id}
                  onPress={() => setExamSubjId(active ? null : sub.id)}
                  style={{
                    paddingHorizontal: 10,
                    paddingVertical: 6,
                    borderRadius: t.radius.pill,
                    backgroundColor: active ? sub.color : c.surfaceAlt,
                  }}
                >
                  <Text variant="caption" color={active ? '#FFFFFF' : c.sub} style={{ fontFamily: 'Karla_700Bold' }}>
                    {sub.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}
        <Button
          title="Add exam"
          compact
          disabled={examTitle.trim().length < 2 || !/^\d{4}-\d{2}-\d{2}$/.test(examDate.trim())}
          onPress={() => {
            addExam({
              title: examTitle.trim(),
              subjectId: examSubjId,
              startsAt: `${examDate.trim()}T10:00`,
            });
            setExamTitle('');
            toast.show({ message: 'Exam added — add prep topics below.' });
          }}
        />
      </Card>

      {/* Exam list + Topic Checklists */}
      <View style={{ gap: 12, marginTop: t.spacing.md }}>
        {exams.map((exam) => {
          const subj = subjects.find((s) => s.id === exam.subjectId);
          const topics = examTopics.filter((x) => x.examId === exam.id);
          const doneCount = topics.filter((x) => x.completed).length;
          const draft = topicInputs[exam.id] ?? '';
          return (
            <Card key={exam.id} style={{ gap: 8 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View style={{ flex: 1 }}>
                  <Text variant="cardTitle">{exam.title}</Text>
                  <Text variant="caption" color={c.sub}>
                    {subj ? `${subj.name} · ` : ''}{exam.startsAt.slice(0, 10)} · {doneCount}/{topics.length} topics ready
                  </Text>
                </View>
                <Pressable onPress={() => removeExam(exam.id)} hitSlop={8}>
                  <Icon name="trash" size={16} color={c.terra} />
                </Pressable>
              </View>

              {topics.map((topic) => (
                <View key={topic.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 3 }}>
                  <Pressable
                    onPress={() => toggleExamTopic(topic.id)}
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 6,
                      backgroundColor: topic.completed ? c.sage : 'transparent',
                      borderWidth: topic.completed ? 0 : 1.5,
                      borderColor: c.borderStrong,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {topic.completed && <Icon name="check" size={13} color={c.onSage} strokeWidth={2.8} />}
                  </Pressable>
                  <Text
                    variant="body"
                    color={topic.completed ? c.faint : c.ink}
                    style={[{ flex: 1 }, topic.completed && { textDecorationLine: 'line-through' }]}
                  >
                    {topic.title} ({topic.estimateMinutes}m)
                  </Text>
                  <Pressable onPress={() => removeExamTopic(topic.id)} hitSlop={8}>
                    <Icon name="close" size={14} color={c.faint} />
                  </Pressable>
                </View>
              ))}

              <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
                <TextField
                  value={draft}
                  onChangeText={(v) => setTopicInputs((p) => ({ ...p, [exam.id]: v }))}
                  placeholder="Add chapter or topic…"
                  style={{ flex: 1, minHeight: 40, paddingVertical: 8 }}
                />
                <Button
                  title="Add"
                  kind="secondary"
                  compact
                  disabled={!draft.trim()}
                  onPress={() => {
                    addExamTopic({ examId: exam.id, title: draft.trim(), estimateMinutes: 35 });
                    setTopicInputs((p) => ({ ...p, [exam.id]: '' }));
                  }}
                />
              </View>
            </Card>
          );
        })}
      </View>
    </Screen>
  );
}
