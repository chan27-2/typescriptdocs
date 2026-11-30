---
title: Creating Types from Types

oneline: "An overview of the ways in which you can create more types from existing types."
---

TypeScript's type system is very powerful because it allows expressing types _in terms of other types_.

The simplest form of this idea is generics. Additionally, we have a wide variety of _type operators_ available to use.
It's also possible to express types in terms of _values_ that we already have.

By combining various type operators, we can express complex operations and values in a succinct, maintainable way.
In this section we'll cover ways to express a new type in terms of an existing type or value.

- [Generics](/handbook/type-manipulation/generics) - Types which take parameters
- [Keyof Type Operator](/handbook/type-manipulation/keyof-type-operator) - Using the `keyof` operator to create new types
- [Typeof Type Operator](/handbook/type-manipulation/typeof-type-operator) - Using the `typeof` operator to create new types
- [Indexed Access Types](/handbook/type-manipulation/indexed-access-types) - Using `Type['a']` syntax to access a subset of a type
- [Conditional Types](/handbook/type-manipulation/conditional-types) - Types which act like if statements in the type system
- [Mapped Types](/handbook/type-manipulation/mapped-types) - Creating types by mapping each property in an existing type
- [Template Literal Types](/handbook/type-manipulation/template-literal-types) - Mapped types which change properties via template literal strings
