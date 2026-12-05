'use server';

import { auth } from '@clerk/nextjs/server';
import {
  joinFocusGroup,
  leaveFocusGroup,
  submitFocusGroupInterest,
  type SfFocusGroupInterestInput,
} from '@adwiise/site-features/focus-groups';
import { sfBackend } from './backend';

export async function joinFocusGroupAction(focusGroupId: number) {
  const { userId } = await auth();
  return joinFocusGroup(sfBackend, userId, Number(focusGroupId));
}

export async function leaveFocusGroupAction(focusGroupId: number) {
  const { userId } = await auth();
  return leaveFocusGroup(sfBackend, userId, Number(focusGroupId));
}

export async function submitFocusGroupInterestAction(input: SfFocusGroupInterestInput) {
  return submitFocusGroupInterest(sfBackend, input);
}
