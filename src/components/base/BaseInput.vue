<script setup>
import { computed, ref } from 'vue'
import AppIcon from './AppIcon.vue'

// Pemakaian: <BaseInput v-model="form.nama" label="Nama" :error="errors.nama" />
const model = defineModel({ type: [String, Number], default: '' })

const props = defineProps({
  label: { type: String, default: '' },
  type: { type: String, default: 'text' },
  placeholder: { type: String, default: '' },
  error: { type: [String, Array], default: '' },
  hint: { type: String, default: '' },
  required: { type: Boolean, default: false },
})

// id unik agar <label for> terhubung ke <input>
const id = `input-${Math.random().toString(36).slice(2, 9)}`

// Untuk kolom kata sandi: tombol mata untuk menampilkan atau menyembunyikan isi
const tampil = ref(false)
const jenisInput = computed(() =>
  props.type === 'password' && tampil.value ? 'text' : props.type,
)
</script>

<template>
  <div class="field">
    <label v-if="label" :for="id" class="field-label">
      {{ label }} <span v-if="required" class="wajib">*</span>
    </label>
    <textarea v-if="type === 'textarea'" :id="id" v-model="model" class="field-control"
      :class="{ invalid: error }" :placeholder="placeholder" rows="3"></textarea>
    <div v-else class="control-wrap">
      <input :id="id" v-model="model" class="field-control"
        :class="{ invalid: error, 'has-toggle': type === 'password' }"
        :type="jenisInput" :placeholder="placeholder" :required="required" />
      <button v-if="type === 'password'" type="button" class="toggle"
        :aria-label="tampil ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'"
        @click="tampil = !tampil">
        <AppIcon :name="tampil ? 'eyeOff' : 'eye'" :size="18" />
      </button>
    </div>
    <small v-if="error" class="field-error">{{ Array.isArray(error) ? error[0] : error }}</small>
    <small v-else-if="hint" class="field-hint">{{ hint }}</small>
  </div>
</template>

<style scoped>
.field { display: flex; flex-direction: column; gap: 6px; }
.field-label { font-weight: 600; font-size: var(--font-size-sm); }
.wajib { color: var(--color-danger); }
.field-control {
  min-height: 40px; padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border); border-radius: var(--radius-md);
  background: var(--color-surface); color: var(--color-text); outline: none;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.field-control:focus { border-color: var(--color-primary); box-shadow: 0 0 0 3px var(--color-primary-soft); }
.field-control.invalid { border-color: var(--color-danger); }
.field-error { color: var(--color-danger); }
.field-hint { color: var(--color-text-muted); }
.control-wrap { position: relative; display: flex; }
.control-wrap .field-control { flex: 1; }
.field-control.has-toggle { padding-right: 44px; }
.toggle {
  position: absolute; right: 8px; top: 50%; transform: translateY(-50%);
  border: 0; background: none; cursor: pointer; color: var(--color-text-muted);
  display: grid; place-items: center; padding: 4px;
}
.toggle:hover { color: var(--color-text); }
</style>
