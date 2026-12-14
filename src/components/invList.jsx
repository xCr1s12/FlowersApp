import React, { memo, useCallback } from 'react'
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native'
import Skeleton from 'react-native-reanimated-skeleton'

import Card from './InvCard'
import { Colores, EstilosTexto } from '../constants/tema'
import { useTranslation } from 'react-i18next'

const COLUMN_GAP = 8
const CARD_HEIGHT_EXTRA = 15
const ROW_TOP_PADDING = 20
const CardMemo = memo(Card)
const SKELETON_ITEMS = [0, 1, 2, 3, 4, 5]

function SkeletonCard({ size }) {
  return (
    <Skeleton
      isLoading
      containerStyle={[
        styles.skeletonCard,
        { width: size, height: size + CARD_HEIGHT_EXTRA },
      ]}
      layout={[
        {
          key: 'image',
          width: size - 16,
          height: Math.round(size * 0.48),
          borderRadius: 8,
        },
        {
          key: 'title',
          width: Math.round(size * 0.62),
          height: 12,
          marginTop: 10,
          alignSelf: 'center',
        },
        {
          key: 'date',
          width: Math.round(size * 0.44),
          height: 8,
          marginTop: 8,
          alignSelf: 'center',
        },
        {
          key: 'message',
          width: size - 32,
          height: 18,
          marginTop: 8,
          alignSelf: 'center',
        },
      ]}
      boneColor="#F3E3B5"
      highlightColor="#FFF7E8"
    />
  )
}

export default function InvList({
  data,
  listHeader,
  onCardPress,
  loading = false,
  ready = true,
  error = null,
}) {
  const { t } = useTranslation("common")

  const { width } = useWindowDimensions()
  const listaVacia = !loading && (!data || data.length === 0)
  const cardSize = Math.min(176, Math.floor((width - 16 - COLUMN_GAP) / 2))
  const rowHeight = cardSize + CARD_HEIGHT_EXTRA + ROW_TOP_PADDING

  const renderSkeleton = useCallback(
    () => <SkeletonCard size={cardSize} />,
    [cardSize],
  )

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
  const header = (
    <>
      {listHeader}
    </>
  )

  return (
    <View className="w-full flex-1">
      {!ready ? (
        <View className="flex-1">{header}</View>
      ) : loading ? (
        <FlatList
          data={SKELETON_ITEMS}
          renderItem={renderSkeleton}
          keyExtractor={(item) => String(item)}
          numColumns={2}
          columnWrapperStyle={styles.wrap}
          contentContainerStyle={styles.content}
          ListHeaderComponent={header}
          getItemLayout={(_, index) => ({
            length: rowHeight,
            offset: rowHeight * Math.floor(index / 2),
            index,
          })}
          initialNumToRender={6}
          windowSize={5}
          removeClippedSubviews
        />
      ) : !listaVacia ? (
        <FlatList
          data={data}
          renderItem={renderItem}
          keyExtractor={(item, index) => String(item.id ?? index)}
          numColumns={2}
          columnWrapperStyle={styles.wrap}
          contentContainerStyle={styles.content}
          ListHeaderComponent={header}
          getItemLayout={(_, index) => ({
            length: rowHeight,
            offset: rowHeight * Math.floor(index / 2),
            index,
          })}
          initialNumToRender={8}
          windowSize={7}
          removeClippedSubviews
        />
      ) : (
        <ScrollView
          contentContainerStyle={styles.emptyScrollContent}
        >
          {listHeader}
          {error ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>
                {t("inventory.loadError")}
              </Text>
              <Text style={styles.errorDescription}>{error}</Text>
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>{t("inventory.emptyTitle")}</Text>
              <Text style={styles.emptyDescription}>
                {t("inventory.emptyDescription")}
              </Text>
            </View>
          )}
        </ScrollView>
      )}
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
  skeletonCard: {
    alignItems: 'stretch',
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    borderRadius: 4,
    backgroundColor: Colores.crema,
    padding: 8,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingBottom: 4,
  },
  emptyScrollContent: {
    flexGrow: 1,
  },
  errorDescription: {
    ...EstilosTexto.cuerpo,
    color: Colores.aviso,
    textAlign: "center",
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
