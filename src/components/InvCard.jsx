import React from 'react'
import { Image, Pressable, View, StyleSheet, Text } from 'react-native'
import { Colores, EstilosTexto } from '../constants/tema'
import EnElJardinIcon from '../assets/iconos-svg/inventario-y-jardin/en-el-jardin.svg'
import MedallaIcon from '../assets/iconos-svg/inventario-y-jardin/medalla.svg'
import FlorEnLaMesaIcon from '../assets/iconos-svg/sprites/flor-en-la-mesa.svg'

const REF_SIZE = 150
const REF_COLOR = '#FFF7E8'   // fondo de la card
const REF_ACCENT = '#F3E3B5'  // fondo de la imagen 

export default function Card({
  title,
  date,
  text,
  size = REF_SIZE,
  color = REF_COLOR,
  accent = REF_ACCENT,
  image,
  imageResizeMode = 'cover',
  favorite = false,
  planted = false,
  enHogar = false,
  onPress,
}) {
  return (
    <Pressable
      className="border-2 rounded-md p-2 overflow-hidden active:opacity-[0.85]"
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={onPress ? `Ver detalle de ${title}` : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={[styles.card, { width: size, height: size + 15, backgroundColor: color }]}
    >
      {/* Imagen con fondo de color */}
      <View
        className="flex-1 rounded-lg overflow-hidden"
        style={{ backgroundColor: accent }}
      >
        {image ? (
          <Image source={image} className="w-full h-full" resizeMode={imageResizeMode} />
        ) : null}
        {planted || enHogar ? (
          <View pointerEvents="none" style={styles.gardenBadge}>
            {enHogar ? (
              <FlorEnLaMesaIcon width={16} height={16} />
            ) : (
              <EnElJardinIcon width={16} height={16} />
            )}
          </View>
        ) : null}
        {favorite ? (
          <View pointerEvents="none" style={styles.favoriteBadge}>
            <MedallaIcon width={13} height={17} />
          </View>
        ) : null}
      </View>

      {/* Título o nombre del remitente */}
      <Text
        className="text-center tracking-widest mt-2.5"
        style={styles.title}
        numberOfLines={1}
      >
        {String(title).toUpperCase()}
      </Text>

      {/* Fecha */}
      <Text
        className="text-center mt-2"
        style={styles.date}
        numberOfLines={1}
      >
        {date}
      </Text>

      {/* Texto */}
      <View
        className="mt-2 rounded-md px-2 py-1.5 items-center justify-center"
        style={{ backgroundColor: accent }}
      >
        <Text className="text-center" style={styles.text} numberOfLines={1}>
          {text}
        </Text>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    borderColor: '#4A3A2A',
  },
  gardenBadge: {
    position: 'absolute',
    top: 4,
    left: 4,
  },
  favoriteBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
  },
  title: {
    ...EstilosTexto.cardTitulo,
    color: Colores.marronOscuro,
  },
  date: {
    ...EstilosTexto.meta,
    color: Colores.marronOscuro,
  },
  text: {
    ...EstilosTexto.cuerpo,
    color: Colores.marronOscuro,
  },
})
