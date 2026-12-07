import React, { memo, useCallback } from 'react'
import { View, FlatList, StyleSheet, Text, useWindowDimensions } from 'react-native'

import Card from './InvCard'
import { Colores, EstilosTexto } from '../constants/tema'

const COLUMN_GAP = 8
const CARD_HEIGHT_EXTRA = 15
const ROW_TOP_PADDING = 20
const CardMemo = memo(Card)


export default function InvList({ data, onCardPress }) {

  const { width } = useWindowDimensions()
  const listaVacia = !data || data.length === 0
  const cardSize = Math.min(176, Math.floor((width - 16 - COLUMN_GAP) / 2))
  const rowHeight = cardSize + CARD_HEIGHT_EXTRA + ROW_TOP_PADDING

  
  const renderItem = useCallback(
    ({ item }) => (
      <CardMemo
        size={cardSize}
        title={item.title}
        date={item.date}
        text={item.text}
        image={item.image}
        imageResizeMode={item.imageResizeMode}
        accent={item.accent}
        favorite={item.favorite}
        planted={item.enJardin === true}
        enHogar={item.enHogar === true}
        onPress={onCardPress ? () => onCardPress(item) : undefined}
      />
    ),
    [cardSize, onCardPress]
  ) 

  return (
    <View className="w-full flex-1">
        {!listaVacia ?
      // valores por verdadero 
      // Flatlist que muestra los objetos en coleccion
      <FlatList
        data={data}
        renderItem={renderItem}
        keyExtractor={(item, index) => String(item.id ?? index)}
        numColumns={2}
        columnWrapperStyle={styles.wrap}
        contentContainerStyle={styles.content}
        getItemLayout={(_, index) => ({
          length: rowHeight,
          offset: rowHeight * Math.floor(index / 2),
          index,
        })}
        initialNumToRender={8}
        windowSize={7}
        removeClippedSubviews
      /> : 

      //valores por falso 
      // contenedor con texto que describe que el inventario esta vacio
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>Inventario Vacío</Text>
          <Text style={styles.emptyDescription}>
            Cuando hayan recuerdos en el inventario aparecerán acá
          </Text>
        </View>}
    </View>
  )
}


const styles = StyleSheet.create({
    content: {
        justifyContent: "space-between",
    },
    wrap: {
        paddingHorizontal: 8,
        paddingTop: ROW_TOP_PADDING,
        gap: COLUMN_GAP,
    },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingBottom: 4,
  },
  emptyTitle: {
    ...EstilosTexto.tituloPantalla,
    textTransform: "none",
    color: Colores.marronTexto,
    marginBottom: 8,
    textAlign: "center",
  },
  emptyDescription: {
    ...EstilosTexto.cuerpo,
    color: Colores.placeholder,
    lineHeight: 18,
    textAlign: "center",
  },
});
