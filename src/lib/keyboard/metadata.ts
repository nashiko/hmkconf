/*
 * This program is free software: you can redistribute it and/or modify it under
 * the terms of the GNU General Public License as published by the Free Software
 * Foundation, either version 3 of the License, or (at your option) any later
 * version.
 *
 * This program is distributed in the hope that it will be useful, but WITHOUT
 * ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS
 * FOR A PARTICULAR PURPOSE. See the GNU General Public License for more
 * details.
 *
 * You should have received a copy of the GNU General Public License along with
 * this program. If not, see <https://www.gnu.org/licenses/>.
 */

import { uint8Schema, uint16Schema } from "$lib/integer"
import {
  HMK_MAX_NUM_ADVANCED_KEYS,
  HMK_MAX_NUM_KEYS,
  HMK_MAX_NUM_LAYERS,
  HMK_MAX_NUM_PROFILES,
} from "$lib/libhmk"
import z from "zod"
import { Keycode, MO, PF } from "../libhmk/keycodes"

const uint16HexSchema = z.union([
  uint16Schema,
  z
    .string()
    .regex(/0x[0-9a-fA-F]{4}/)
    .transform((val) => parseInt(val, 16)),
])

const keycodeSchema = z.union([
  uint8Schema,
  z.string().transform((val, ctx) => {
    const moKeycode = val.match(/^MO\((\d+\))$/)
    if (moKeycode) return MO(parseInt(moKeycode[1]))

    const pfKeycode = val.match(/^PF\((\d+\))$/)
    if (pfKeycode) return PF(parseInt(pfKeycode[1]))

    if (!Object.keys(Keycode).includes(val)) {
      ctx.addIssue({
        code: "custom",
        message: `Unknown keycode: ${val}`,
        input: val,
      })
      return z.NEVER
    }

    return Keycode[val as keyof typeof Keycode]
  }),
])

const keyboardLayoutSchema = z
  .object({
    labels: z
      .array(z.union([z.string(), z.array(z.string()).min(3)]))
      .default([]),
    keymap: z.array(
      z.array(
        z.object({
          key: uint8Schema,
          w: z.number().min(1).default(1),
          h: z.number().min(1).default(1),
          x: z.number().default(0),
          y: z.number().default(0),
          option: z.tuple([z.int().min(0), z.int().min(0)]).optional(),
        }),
      ),
    ),
  })
  .superRefine((val, ctx) => {
    const optionMaxValues = val.labels.map((l) =>
      typeof l === "string" ? 2 : l.length - 1,
    )
    for (const { option } of val.keymap.flat()) {
      if (option === undefined) continue
      if (
        option[0] >= val.labels.length ||
        option[1] >= optionMaxValues[option[0]]
      ) {
        ctx.addIssue({
          code: "custom",
          message: "Option key or value is out of range",
          input: option,
        })
      }
    }
  })

export type KeyboardLayout = z.infer<typeof keyboardLayoutSchema>

export const keyboardMetadataSchema = z
  .object({
    name: z.string(),
    vendorId: uint16HexSchema,
    productId: uint16HexSchema,

    adcResolution: z.int().min(1).max(16),
    numProfiles: z.int().min(1).max(HMK_MAX_NUM_PROFILES),
    numLayers: z.int().min(1).max(HMK_MAX_NUM_LAYERS),
    numKeys: z.int().min(1).max(HMK_MAX_NUM_KEYS),
    numAdvancedKeys: z.int().min(1).max(HMK_MAX_NUM_ADVANCED_KEYS),

    layout: keyboardLayoutSchema,
    defaultKeymap: z.array(z.array(keycodeSchema)),
  })
  .superRefine((val, ctx) => {
    if (val.defaultKeymap.length !== val.numLayers) {
      ctx.addIssue({
        code: "custom",
        message: `Expected defaultKeymap to have ${val.numLayers} layers`,
      })
    }

    if (val.defaultKeymap.some((layer) => layer.length !== val.numKeys)) {
      ctx.addIssue({
        code: "custom",
        message: `Expected defaultKeymap layers to have ${val.numKeys} keys`,
      })
    }
  })

export type KeyboardMetadata = z.infer<typeof keyboardMetadataSchema>

export const demoMetadata = keyboardMetadataSchema.parse({
  name: "HE60",
  vendorId: "0xAB50",
  productId: "0xAB60",

  adcResolution: 12,
  numProfiles: 4,
  numLayers: 4,
  numKeys: 69,
  numAdvancedKeys: 32,

  layout: {
    labels: [
      "Single Backspace",
      "ISO Enter",
    ],
    keymap: [
      [
        { key: 0 },
        { key: 1 },
        { key: 2 },
        { key: 3 },
        { key: 4 },
        { key: 5 },
        { key: 6 },
        { key: 7 },
        { key: 8 },
        { key: 9 },
        { key: 10 },
        { key: 11 },
        { key: 12 },
        { key: 13, option: [0, 0] },
        { key: 14, option: [0, 0] },
        { key: 14, w: 2, option: [0, 1] },
      ],
      [
        { key: 15, w: 1.5 },
        { key: 16 },
        { key: 17 },
        { key: 18 },
        { key: 19 },
        { key: 20 },
        { key: 21 },
        { key: 22 },
        { key: 23 },
        { key: 24 },
        { key: 25 },
        { key: 26 },
        { key: 27 },
        { key: 28, w: 1.5, option: [1, 0]},
        { key: 42, w: 1.25, h: 2, x:-2.25, option: [1, 1] }
      ],
      [
        { key: 29, w: 1.75 },
        { key: 30 },
        { key: 31 },
        { key: 32 },
        { key: 33 },
        { key: 34 },
        { key: 35 },
        { key: 36 },
        { key: 37 },
        { key: 38 },
        { key: 39 },
        { key: 40 },
        { key: 41, x: -1, option: [1, 1] },
        { key: 42, w: 2.25, option: [1, 0] },
      ],
      [
        { key: 43, w: 2 },
        { key: 44 },
        { key: 46 },
        { key: 45 },
        { key: 47 },
        { key: 48 },
        { key: 49 },
        { key: 50 },
        { key: 51 },
        { key: 52 },
        { key: 53 },
        { key: 54 },
        { key: 55 },
        { key: 56 },
      ],
      [
        { key: 57, w: 1.25},
        { key: 58 },
        { key: 59, w: 1.25},
        { key: 60, w: 1.25},
        { key: 61, w: 2,},
        { key: 62, w: 2,},
        { key: 63, w: 1.25},
        { key: 64 },
        { key: 65 },
        { key: 66 },
        { key: 67 },
        { key: 68 },
      ],
    ],
  },
  defaultKeymap: [
    [
      "KC_ESC",
      "KC_1",
      "KC_2",
      "KC_3",
      "KC_4",
      "KC_5",
      "KC_6",
      "KC_7",
      "KC_8",
      "KC_9",
      "KC_0",
      "KC_MINS",
      "KC_EQL",
      "KC_INT3",
      "KC_BSPC",
      "KC_TAB",
      "KC_Q",
      "KC_W",
      "KC_E",
      "KC_R",
      "KC_T",
      "KC_Y",
      "KC_U",
      "KC_I",
      "KC_O",
      "KC_P",
      "KC_LBRC",
      "KC_RBRC",
      "KC_BSLS",
      "KC_CAPS",
      "KC_A",
      "KC_S",
      "KC_D",
      "KC_F",
      "KC_G",
      "KC_H",
      "KC_J",
      "KC_K",
      "KC_L",
      "KC_SCLN",
      "KC_QUOT",
      "KC_BSLS",
      "KC_ENT",
      "KC_LSFT",
      "KC_Z",
      "KC_X",
      "KC_C",
      "KC_V",
      "KC_B",
      "KC_N",
      "KC_M",
      "KC_COMM",
      "KC_DOT",
      "KC_SLSH",
      "KC_INT1",
      "KC_UP",
      "KC_DEL",
      "KC_LCTL",
      "KC_LGUI",
      "KC_LALT",
      "KC_INT4",
      "KC_SPC",
      "MO(1)",
      "KC_INT5",
      "KC_RALT",
      "KC_RCTL",
      "KC_LEFT",
      "KC_DOWN",
      "KC_RGHT"
    ],
    [
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______"
    ],
    [
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______"
    ],
    [
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______",
      "_______"
    ]
  ],
})
