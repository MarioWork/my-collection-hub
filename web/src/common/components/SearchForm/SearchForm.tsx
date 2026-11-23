import { Search } from 'lucide-react';
import { Form } from 'react-router';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@components/ui/input-group';
import { Button } from '@components/ui/button';

type Props = {
  // The page that shows the results: the field's text goes there as `?<paramName>=`.
  action: string;
  paramName: string;
  label: string;
  placeholder: string;
};

type SearchFieldProps = {
  paramName: string;
  label: string;
  placeholder: string;
};

// The text field, sent as `?<paramName>=`.
function SearchField({ paramName, label, placeholder }: SearchFieldProps) {
  return (
    <InputGroup className="flex-1 border-input bg-card">
      <InputGroupAddon>
        <Search aria-hidden="true" />
      </InputGroupAddon>
      <InputGroupInput
        type="text"
        name={paramName}
        inputMode="search"
        enterKeyHint="search"
        aria-label={label}
        placeholder={placeholder}
      />
    </InputGroup>
  );
}

// A search box that opens a results page: the global Home searches every section, a section's home its catalogue.
// A plain GET form, so Enter and the Search button both work, and the results page is the one that searches.
function SearchForm({ action, paramName, label, placeholder }: Props) {
  return (
    <Form method="get" action={action} role="search" aria-label={label} className="flex w-full gap-2">
      <SearchField paramName={paramName} label={label} placeholder={placeholder} />
      <Button type="submit" variant="outline">
        Search
      </Button>
    </Form>
  );
}

export default SearchForm;
