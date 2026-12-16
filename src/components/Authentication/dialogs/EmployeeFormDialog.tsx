import {
  validEmail as emailValid,
  validPhone as phoneValid,
  nameProblem
} from '../../../../supabase/functions/_shared/validation'

import { useState, type FormEvent } from 'react'

import {
  Button,
  CloseButton,
  Dialog,
  Field,
  Input,
  Portal,
  SimpleGrid,
  Text
} from '@chakra-ui/react'

import {
  EMPTY_EMPLOYEE_FORM,
  EMPLOYEE_FIELDS,
  type Employee,
  type EmployeeFormValues
} from '@/types/employee'

interface Props {
  open: boolean
  employee: Employee | null
  isAdmin: boolean
  onClose: () => void
  onSubmit: (values: EmployeeFormValues) => Promise<void>
}

export default function EmployeeFormDialog({
  open,
  employee,
  isAdmin,
  onClose,
  onSubmit
}: Props) {

  const [values, setValues] = useState<EmployeeFormValues>(() =>
    employee
      ? {
          f_name: employee.f_name,
          m_name: employee.m_name ?? '',
          l_name: employee.l_name,
          ext_name: employee.ext_name ?? '',
          email: employee.email ?? '',
          phone: employee.phone ?? ''
        }
      : EMPTY_EMPLOYEE_FORM
  )

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const fields = EMPLOYEE_FIELDS.filter(
    field =>
      isAdmin ||
      !employee ||
      !['email', 'phone'].includes(field.key)
  )

  // FORM VALIDATION
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')

    const problem = nameProblem(values)

    if (problem) {
      setError(problem)
      return
    }

    if (!employee || isAdmin) {
      if (!emailValid(values.email ?? '')) {
        setError('Enter a valid email address.')
        return
      }

      if (!phoneValid(values.phone ?? '')) {
        setError('Enter 7–15 digits, for example 09171234567.')
        return
      }
    }

    setSaving(true)

    try {
      await onSubmit(values)
      onClose()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save employee.'
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog.Root
      open={open}
      onOpenChange={details => {
        if (!details.open) onClose()
      }}
      placement="center"
    >
      <Portal>
        <Dialog.Backdrop />

        <Dialog.Positioner px="1rem">
          <Dialog.Content maxW="36rem">

            <form onSubmit={submit}>

              {/* MODAL HEADER */}
              <Dialog.Header>
                <Dialog.Title>
                  {employee ? 'Update Employee' : 'Add Employee'}
                </Dialog.Title>
              </Dialog.Header>

              {/* MODAL BODY */}
              <Dialog.Body>

                <SimpleGrid
                  columns={{ base: 1, md: 2 }}
                  gap="1rem"
                >
                  {fields.map(field => (
                    <Field.Root
                      key={field.key}
                      required={field.required}
                    >
                      <Field.Label>
                        {field.label}

                        {field.required && (
                          <Field.RequiredIndicator />
                        )}
                      </Field.Label>

                      <Input
                        type={field.type ?? 'text'}
                        value={values[field.key] ?? ''}
                        placeholder={field.placeholder}
                        required={field.required}
                        onChange={e =>
                          setValues(previous => ({
                            ...previous,
                            [field.key]: e.target.value
                          }))
                        }
                      />

                    </Field.Root>
                  ))}
                </SimpleGrid>

                {/* REGULAR USER NOTICE */}
                {!isAdmin && (
                  <Text
                    mt="4"
                    color="fg.muted"
                    fontSize="xs"
                  >
                    Email and phone details are restricted to
                    administrators.
                  </Text>
                )}

                {/* ERROR MESSAGE */}
                {error && (
                  <Text
                    mt="4"
                    color="red.600"
                    bg="red.50"
                    padding="3"
                    borderRadius="8px"
                    fontSize="sm"
                    role="alert"
                  >
                    {error}
                  </Text>
                )}

              </Dialog.Body>

              {/* MODAL FOOTER */}
              <Dialog.Footer>

                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  disabled={saving}
                >
                  Cancel
                </Button>

                <Button
                  type="submit"
                  loading={saving}
                  loadingText="Saving..."
                >
                  {employee ? 'Save Changes' : 'Add Employee'}
                </Button>

              </Dialog.Footer>

              {/* CLOSE BUTTON */}
              <Dialog.CloseTrigger asChild>
                <CloseButton size="sm" />
              </Dialog.CloseTrigger>

            </form>

          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}