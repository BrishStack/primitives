<script setup lang="ts">
import { Dialog, Select, Switch } from '@brishstack/primitives/vue';
import { ref } from 'vue';

const open = ref(false);
const tea = ref('assam');
const gift = ref(false);
const order = ref('No order yet');

const send = () => {
  order.value = `${tea.value}, ${gift.value ? 'as a gift' : 'for me'}`;
  open.value = false;
};
</script>

<template>
  <p>{{ order }}</p>
  <Dialog.Root v-model:open="open">
    <Dialog.Trigger>Order tea</Dialog.Trigger>
    <Dialog.Overlay class="behind" />
    <Dialog.Content class="panel">
      <Dialog.Title>Your tea</Dialog.Title>
      <form @submit.prevent="send">
        <Select.Root v-model="tea">
          <Select.Trigger aria-label="Tea"><Select.Value /></Select.Trigger>
          <Select.Content class="list">
            <Select.Item value="assam">Assam</Select.Item>
            <Select.Item value="sencha">Sencha</Select.Item>
          </Select.Content>
        </Select.Root>
        <Switch.Root v-model="gift" class="switch"><Switch.Thumb /> A gift</Switch.Root>
        <button type="submit">Order</button>
      </form>
    </Dialog.Content>
  </Dialog.Root>
</template>
