# JSON Serialization conventions — AI brief

**Goal:** Consistent `fromJson` and `toJson` methods for data models.

## fromJson Implementation
- Static method `fromJson(json: JsonObject): Model` that constructs an instance.
- For primitives (string, number, boolean): assign directly from `json.field`.
- For `Date`: `new Date(json.field)`.
- For nested models: `NestedModel.fromJson(json.field)`.
- For arrays of models: `json.field.map(NestedModel.fromJson)`.
- For special types (e.g., `TimeValue`): use their static methods like `TimeValue.from24Format(json.field)`.

## toJson Implementation
- Instance method `toJson(): JsonObject` that returns a plain object.
- For primitives: `this.field`.
- For `Date`: `this.field.toISOString()`.
- For nested models: `this.field.toJson()`.
- For arrays: `this.field.map(item => item.toJson())`.

## Patterns
- Ensure all dependent models have `fromJson` and `toJson`.
- Handle optional fields with conditional assignment or defaults.
- Use `JsonObject` type for JSON parameters.

## Examples
- Primitive: `name: json.name`
- Date: `date: new Date(json.date)`
- Nested: `slot: Slot.fromJson(json.slot)`
- Array: `slots: json.slots.map(Slot.fromJson)`
