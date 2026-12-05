<script setup>
import { onBeforeUnmount, onMounted } from 'vue'
import { useConfirmStore } from '@/stores/confirm'
import BaseButton from './BaseButton.vue'

const konfirmasi = useConfirmStore()

// Tombol Esc sama dengan membatalkan
function saatTekan(e) {
  if (e.key === 'Escape' && konfirmasi.terbuka) konfirmasi.jawab(false)
}
onMounted(() => window.addEventListener('keydown', saatTekan))
onBeforeUnmount(() => window.removeEventListener('keydown', saatTekan))
</script>

<template>
  <Transition name="dlg">
    <div v-if="konfirmasi.terbuka" class="overlay" role="dialog" aria-modal="true"
      aria-labelledby="dlg-judul" @click.self="konfirmasi.jawab(false)">
      <div class="dialog">
        <h3 id="dlg-judul">{{ konfirmasi.opsi.judul }}</h3>
        <p v-if="konfirmasi.opsi.pesan">{{ konfirmasi.opsi.pesan }}</p>
        <div class="aksi">
          <BaseButton variant="secondary" @click="konfirmasi.jawab(false)">
            {{ konfirmasi.opsi.teksTidak }}
          </BaseButton>
          <BaseButton :variant="konfirmasi.opsi.tone" @click="konfirmasi.jawab(true)">
            {{ konfirmasi.opsi.teksYa }}
          </BaseButton>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.overlay {
  position: fixed; inset: 0; z-index: 60; display: grid; place-items: center;
  background: rgb(15 23 42 / 45%); padding: var(--space-4);
}
.dialog {
  width: 100%; max-width: 420px; background: var(--color-surface);
  border-radius: var(--radius-lg, 12px); padding: var(--space-5);
  box-shadow: 0 20px 48px rgb(15 23 42 / 30%);
}
.dialog h3 { font-size: var(--font-size-md); font-weight: 700; margin: 0 0 var(--space-2); }
.dialog p { margin: 0 0 var(--space-4); color: var(--color-text-muted); }
.aksi { display: flex; justify-content: flex-end; gap: var(--space-2); }
.dlg-enter-from, .dlg-leave-to { opacity: 0; }
.dlg-enter-active, .dlg-leave-active { transition: opacity 0.15s; }
</style>
