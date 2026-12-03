import { StyleSheet } from "react-native"
import { Colors } from "../colors"
import { Sombras } from "../shadows"


export const ContainerStyles = StyleSheet.create({
    normalContainer: {
        flex: 1,
        padding: 10,
    },
    centerContainer: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        padding: 10,
    },
    
    telaConteudo: {
        padding: 16,
        paddingBottom: 40,
    },
    
    formContainer: {
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: Colors.branco,
        borderRadius: 16,
        padding: 20,
        ...Sombras.leve,
    },
    sidewaysContainer: {
        flex: 1,
        padding: 10,

        overflow: "scroll",
        flexDirection: "row",
        rowGap: 20
    },
    groupIndexContainer: {
        alignSelf: "center",
        width: "95%"
    },
    login: {
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: Colors.branco,
        borderRadius: 16,
        padding: 20,
        ...Sombras.leve,
      },
})
