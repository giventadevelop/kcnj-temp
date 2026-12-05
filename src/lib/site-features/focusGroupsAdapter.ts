import 'server-only';
import { auth } from '@clerk/nextjs/server';
import type { FocusGroupsAdapter } from '@adwiise/site-features/focus-groups';
import { sfBackend } from './backend';
import { joinFocusGroupAction, leaveFocusGroupAction, submitFocusGroupInterestAction } from './focusGroupsActions';

/** Connects the shared focus groups (@adwiise/site-features) to this site. */
export const focusGroupsAdapter: FocusGroupsAdapter = {
  backend: sfBackend,
  getUserId: async () => (await auth()).userId ?? null,
  join: joinFocusGroupAction,
  leave: leaveFocusGroupAction,
  submitInterest: submitFocusGroupInterestAction,
};
