# Project risks

```dna
apiVersion: github.com/ruinosus/dna/v1
kind: Table
metadata:
  name: risks
spec:
  title: Project risks
  of: Risk
  columns:
    id: id*
    risk: text*
    likelihood: enum low|medium|high*
    impact: {type: integer, min: 1, max: 5, required: true}
  rows:
    - {id: r1, risk: The vendor delays the API, likelihood: medium, impact: 4}
    - {id: r2, risk: The migration loses data, likelihood: low, impact: 5}
    - {id: r3, risk: The team has no QA in December, likelihood: high, impact: 3}
```

# A decision record

```dna
apiVersion: github.com/ruinosus/dna/v1
kind: Kind
metadata:
  name: decision
spec:
  title: The team's decision record
  name: Decision
  owner: github.com/example/team/v1
  fields:
    decisions:
      type: list
      key: id
      of:
        type: object
        fields:
          id: id*
          title: text*
          status: enum proposed|accepted|superseded*
```

# A text with an error

```dna
apiVersion: github.com/ruinosus/dna/v1
kind: Table
metadata:
  name: risks
spec:
  title: Project risks
  columns:
    id: id*
    impact: {type: integer, min: 1, max: 5}
  rows:
    - {id: r1, impact: 9}
```

```js
// not DNA: left alone
# not a heading
```
