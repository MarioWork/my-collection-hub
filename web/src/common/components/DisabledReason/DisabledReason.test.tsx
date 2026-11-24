import { render, screen } from '@test-utils';
import DisabledReason from './DisabledReason';

const HELP_ID = 'field-help';

it('keeps a disabled field’s own description and adds the reason after it', () => {
  render(
    <>
      <DisabledReason reason="Working on it" mode="wrapper">
        <select aria-label="New entries go into" aria-describedby={HELP_ID} disabled>
          <option>Owned</option>
        </select>
      </DisabledReason>
      <p id={HELP_ID}>Ticked on the Add page to start with.</p>
    </>,
  );

  expect(screen.getByRole('combobox', { name: 'New entries go into' })).toHaveAccessibleDescription(
    'Ticked on the Add page to start with. Working on it',
  );
});

it('describes a disabled button by its reason alone when it has no description of its own', () => {
  render(
    <DisabledReason reason="Working on it">
      <button type="button" disabled>
        Save
      </button>
    </DisabledReason>,
  );

  expect(screen.getByRole('button', { name: 'Save' })).toHaveAccessibleDescription('Working on it');
});
