import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

const Stack = createNativeStackNavigator();

/* ---------------------------------------------------
   QUESTION SCREEN
--------------------------------------------------- */
export function Question({ route, navigation }) {

  if (!route.params) {
    return (
      <View style={styles.container}>
        <Text>Loading…</Text>
      </View>
    );
  }

  const { data, index, answers } = route.params;
  const question = data[index];

  const isMultipleAnswer = String(question.type).toLowerCase().includes("multiple");

  const [selected, setSelected] = React.useState(
    isMultipleAnswer ? [] : null
  );

  React.useEffect(() => {
    setSelected(isMultipleAnswer ? [] : null);
  }, [index, isMultipleAnswer]);

  const handleSelect = (choiceIndex) => {
    if (isMultipleAnswer) {
      if (selected.includes(choiceIndex)) {
        setSelected(selected.filter((i) => i !== choiceIndex));
      } else {
        setSelected([...selected, choiceIndex]);
      }
    } else {
      setSelected(choiceIndex);
    }
  };

  const handleNext = () => {
    const updatedAnswers = [...answers, selected];

    if (index + 1 < data.length) {
      navigation.navigate("Question", {
        data,
        index: index + 1,
        answers: updatedAnswers,
      });
    } else {
      navigation.navigate("Summary", {
        data,
        answers: updatedAnswers,
      });
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.prompt}>{question.prompt}</Text>

      {question.choices.map((choice, idx) => {
        const isSelected = isMultipleAnswer
          ? selected.includes(idx)
          : selected === idx;

        return (
          <Pressable
            key={idx}
            onPress={() => handleSelect(idx)}
            style={[
              styles.choiceButton,
              isSelected && styles.choiceButtonSelected
            ]}
          >
            <Text style={styles.choiceText}>{choice}</Text>
          </Pressable>
        );
      })}

      <Pressable
        testID="next-question"
        onPress={handleNext}
        style={styles.nextButton}
      >
        <Text style={{ color: "white", fontSize: 18 }}>Next</Text>
      </Pressable>
    </View>
  );
}

/* ---------------------------------------------------
   SUMMARY SCREEN
--------------------------------------------------- */
export function Summary({ route }) {

  if (!route.params) {
    return (
      <View style={styles.container}>
        <Text>Loading…</Text>
      </View>
    );
  }

  const { data, answers } = route.params;

  const calculateScore = () => {
    let score = 0;

    data.forEach((q, i) => {
      const user = answers[i];

      if (Array.isArray(q.correct)) {
        // multiple-answer
        if (!Array.isArray(user)) return;
        const sortedUser = [...user].sort();
        const sortedCorrect = [...q.correct].sort();
        if (JSON.stringify(sortedUser) === JSON.stringify(sortedCorrect)) {
          score += 1;
        }
      } else {
        // single-answer (like Q1, Q3)
        if (Array.isArray(user)) {
          // if it came in as [0], treat first choice as the answer
          if (user[0] === q.correct) {
            score += 1;
          }
        } else if (user === q.correct) {
          score += 1;
        }
      }
    });

    return score;
  };

  const score = calculateScore();

  return (
    <View style={styles.container}>
      <Text testID="total" style={styles.scoreText}>
        Total Score: {score} / {data.length}
      </Text>

      {data.map((q, i) => {
        const user = answers[i];

        return (
          <View key={i} style={{ marginBottom: 25 }}>
            <Text style={styles.prompt}>{q.prompt}</Text>

            {q.choices.map((choice, idx) => {
              const isCorrect = Array.isArray(q.correct)
                ? q.correct.includes(idx)
                : q.correct === idx;

              const userChose = Array.isArray(user)
                ? user.includes(idx)
                : user === idx;

              let style = { fontSize: 16 };

              if (isCorrect && userChose) {
                style.fontWeight = "bold";
              } else if (!isCorrect && userChose) {
                style.textDecorationLine = "line-through";
              }

              return (
                <Text key={idx} style={style}>
                  {choice}
                </Text>
              );
            })}
          </View>
        );
      })}
    </View>
  );
}

/* ---------------------------------------------------
   APP ENTRY
--------------------------------------------------- */
export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Question"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen
          name="Question"
          component={Question}
          initialParams={{
            data: [
              {
                prompt: "What color are the clouds?",
                type: "multiple-choice",
                choices: ["White", "Blue", "Green", "Red"],
                correct: 0
              },
              {
                prompt: "Which colors are part of the Orlando Magic?",
                type: "multiple-answer",
                choices: ["Blue", "Black", "White", "Red"],
                correct: [0, 1]
              },
              {
                prompt: "Can birds fly?",
                type: "true-false",
                choices: ["True", "False"],
                correct: 0
              }
            ],
            index: 0,
            answers: []
          }}
        />

        <Stack.Screen
          name="Summary"
          component={Summary}
          options={{ headerShown: false }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

/* ---------------------------------------------------
   STYLES
--------------------------------------------------- */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#fff",
  },
  prompt: {
    fontSize: 20,
    marginBottom: 20,
  },
  choiceButton: {
    padding: 15,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    marginBottom: 10,
  },
  choiceButtonSelected: {
    backgroundColor: "#007AFF22",
    borderColor: "#007AFF",
  },
  choiceText: {
    fontSize: 18,
  },
  nextButton: {
    marginTop: 30,
    padding: 15,
    backgroundColor: "#007AFF",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  },
  scoreText: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
  },
});
