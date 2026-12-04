import { Pressable, StyleSheet, Text, View } from "react-native";

type SelectItemProp = {
  text: string;
  selected: boolean;
  disabled?: boolean;
  onToggle: () => void;
};

export function SelectItem(props: SelectItemProp) {
  return (
    <View style={styles.button}>
      <Pressable onPress={props.onToggle} disabled={props.disabled}>
        <Text style={styles.a}>
          {props.text} {props.selected ? "| ✓" : ""}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    marginTop: 10,
    backgroundColor: "#0000000e",
    borderRadius: 15,
    borderBottomColor: "black",
    borderBottomWidth: 1,
    width: "100%",
    minHeight: 35,
    marginBottom: 20,
    justifyContent: "center",
  },
  a: {
    color: "black",
    marginLeft: "2%",
    textAlign: "left",
    alignSelf: "flex-start",
  },
});
