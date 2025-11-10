import React, { useState } from "react";
import {
  View,
  Text,
  Button,
  TextInput,
  Platform,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
  KeyboardAvoidingView,
} from "react-native";
import { Picker } from "@react-native-picker/picker";

const App = () => {
  const [dataIda, setDataIda] = useState("");
  const [dataVolta, setDataVolta] = useState("");
  const [militares, setMilitares] = useState("");
  const [postoGraduacao, setPostoGraduacao] = useState("A");
  const [destino, setDestino] = useState(
    "Deslocamentos para Brasília/Manaus/Rio de Janeiro/São Paulo"
  );
  const [valorDiarias, setValorDiarias] = useState(0);
  const [inserirTaxa, setInserirTaxa] = useState(false);
  const [duracaoViagem, setDuracaoViagem] = useState(0);

  // 👉 Função para formatar automaticamente a data
  const formatarData = (texto) => {
    const apenasNumeros = texto.replace(/\D/g, "");
    if (apenasNumeros.length <= 2) return apenasNumeros;
    if (apenasNumeros.length <= 4)
      return `${apenasNumeros.slice(0, 2)}/${apenasNumeros.slice(2)}`;
    return `${apenasNumeros.slice(0, 2)}/${apenasNumeros.slice(2, 4)}/${apenasNumeros.slice(4, 8)}`;
  };

  const showInfoTooltip = () => {
    Alert.alert(
      "Informação sobre a taxa de deslocamento",
      "Será concedido adicional no valor de R$ 95,00 (noventa e cinco reais), por localidade de destino, nos deslocamentos dentro do território nacional, destinado a cobrir despesas de deslocamento até o local de embarque e do desembarque até o local de trabalho ou de hospedagem e vice-versa."
    );
  };

  const calcularValorDiarias = () => {
    const dataIdaArray = dataIda.split("/");
    const dataVoltaArray = dataVolta.split("/");

    if (
      !dataIda ||
      !dataVolta ||
      dataIdaArray.length < 3 ||
      dataVoltaArray.length < 3
    ) {
      Alert.alert("Erro", "Por favor, insira as datas no formato dd/mm/aaaa.");
      return;
    }

    const dataIdaObj = new Date(
      dataIdaArray[2],
      dataIdaArray[1] - 1,
      dataIdaArray[0]
    );
    const dataVoltaObj = new Date(
      dataVoltaArray[2],
      dataVoltaArray[1] - 1,
      dataVoltaArray[0]
    );

    if (dataVoltaObj < dataIdaObj) {
      Alert.alert("Erro", "A data de volta não pode ser anterior à data de ida.");
      return;
    }

    const diffEmMillis = dataVoltaObj - dataIdaObj;
    const diffEmDias = diffEmMillis / (1000 * 60 * 60 * 24) + 0.5;
    setDuracaoViagem(diffEmDias);

    // === TABELA DE VALORES POR POSTO E DESTINO === (Decreto nº 12.324/2024)
    const valores = {
      A: { capital: 800.0, outras: 700.0, demais: 650.0 },
      B: { capital: 600.0, outras: 515.0, demais: 455.0 },
      C: { capital: 510.0, outras: 450.0, demais: 395.0 },
      D: { capital: 425.0, outras: 380.0, demais: 335.0 },
      E: { capital: 425.0, outras: 380.0, demais: 335.0 },
      F: { capital: 355.0, outras: 315.0, demais: 280.0 },
      G: { capital: 355.0, outras: 315.0, demais: 280.0 },
    };

    let tipoDestino = "capital";
    if (destino === "Deslocamentos para outras capitais de Estados") {
      tipoDestino = "outras";
    } else if (destino === "Demais deslocamentos") {
      tipoDestino = "demais";
    }

    let valor = diffEmDias * valores[postoGraduacao][tipoDestino];
    if (inserirTaxa) valor += 95.0;
    valor = valor * (parseInt(militares) || 1);

    setValorDiarias(valor.toFixed(2));
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 100 }}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>{'\n'}{'\n'}Calculadora de Diárias Militares</Text>

        <Text style={styles.label}>IDA (dd/mm/aaaa):</Text>
        <TextInput
          style={styles.input}
          value={dataIda}
          onChangeText={(texto) => setDataIda(formatarData(texto))}
          placeholder="Ex: 10/11/2025"
          keyboardType="number-pad"
          maxLength={10}
        />

        <Text style={styles.label}>VOLTA (dd/mm/aaaa):</Text>
        <TextInput
          style={styles.input}
          value={dataVolta}
          onChangeText={(texto) => setDataVolta(formatarData(texto))}
          placeholder="Ex: 15/11/2025"
          keyboardType="number-pad"
          maxLength={10}
        />

        <Text style={styles.label}>Total de Militares (mesmo posto):</Text>
        <TextInput
          style={styles.input}
          value={militares}
          onChangeText={setMilitares}
          keyboardType="numeric"
          placeholder="Ex: 1"
        />

        <Text style={styles.label}>Posto ou Graduação:</Text>
        <View style={styles.pickerWrapper}>
          <Picker
            selectedValue={postoGraduacao}
            onValueChange={setPostoGraduacao}
          >
            <Picker.Item
              label="Comandantes das Forças e cargos de Natureza Especial"
              value="A"
            />
            <Picker.Item label="Oficiais-Generais" value="B" />
            <Picker.Item label="Oficiais-Superiores" value="C" />
            <Picker.Item
              label="Oficiais-Intermediários/Subalternos e Aspirantes"
              value="D"
            />
            <Picker.Item
              label="Suboficiais, Subtenentes, Sargentos e Cadetes"
              value="E"
            />
            <Picker.Item
              label="Alunos de formação e escolas preparatórias"
              value="F"
            />
            <Picker.Item label="Demais Praças e Praças Especiais" value="G" />
          </Picker>
        </View>

        <Text style={styles.label}>Destino:</Text>
        <View style={styles.pickerWrapper}>
          <Picker selectedValue={destino} onValueChange={setDestino}>
            <Picker.Item
              label="Deslocamentos para Brasília/Manaus/Rio de Janeiro/São Paulo"
              value="Deslocamentos para Brasília/Manaus/Rio de Janeiro/São Paulo"
            />
            <Picker.Item
              label="Deslocamentos para outras capitais de Estados"
              value="Deslocamentos para outras capitais de Estados"
            />
            <Picker.Item
              label="Demais deslocamentos"
              value="Demais deslocamentos"
            />
          </Picker>
        </View>

        <View style={styles.checkboxContainer}>
          <Switch
            value={inserirTaxa}
            onValueChange={setInserirTaxa}
            trackColor={{ true: "#007bff", false: "#ccc" }}
          />
          <Text style={styles.checkboxLabel}>
            Incluir taxa de deslocamento (R$95,00)
          </Text>
          <TouchableOpacity onPress={showInfoTooltip}>
            <Text style={styles.infoLabel}>Saiba Mais</Text>
          </TouchableOpacity>
        </View>

        <Button title="Calcular" onPress={calcularValorDiarias} color="#007bff" />

        {valorDiarias > 0 && (
          <View style={styles.resultContainer}>
            <Text style={styles.resultLabel}>Duração da Viagem:</Text>
            <Text style={styles.resultText}>{`${duracaoViagem.toFixed(
              1
            )} dias`}</Text>

            <Text style={styles.resultLabel}>Valor Total das Diárias:</Text>
            <Text style={styles.resultText}>{`R$ ${valorDiarias}`}</Text>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 20,
    color: "#007bff",
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
    fontWeight: "500",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    height: 40,
    paddingHorizontal: 10,
    marginBottom: 16,
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    marginBottom: 16,
    overflow: "hidden",
  },
  checkboxContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    flexWrap: "wrap",
  },
  checkboxLabel: {
    fontSize: 16,
    marginLeft: 8,
    flexShrink: 1,
  },
  infoLabel: {
    fontSize: 16,
    marginLeft: 8,
    textDecorationLine: "underline",
    color: "#007bff",
  },
  resultContainer: {
    marginTop: 24,
    backgroundColor: "#f9f9f9",
    padding: 16,
    borderRadius: 10,
  },
  resultLabel: {
    fontSize: 18,
    textAlign: "center",
  },
  resultText: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginVertical: 4,
    color: "#333",
  },
});

export default App;
