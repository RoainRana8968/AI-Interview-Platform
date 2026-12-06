/**
 * genericrunnable.js
 *
 * Builds a self-contained Judge0 program around a supported coding-problem
 * solution. The generated program emits one strict result record per test:
 * __RESULT__|<zero-based-index>|PASS|<base64-encoded actual value>
 */

function parseType(type) {
  if (typeof type !== 'string' || !type.trim()) {
    throw new Error('A non-empty type string is required.');
  }

  const typeStr = type.trim();
  if (typeStr.endsWith('[]')) {
    return { base: 'Array', elementType: parseType(typeStr.slice(0, -2)) };
  }

  for (const collection of ['Map', 'Set', 'List']) {
    const prefix = `${collection}<`;
    if (typeStr.startsWith(prefix) && typeStr.endsWith('>')) {
      const inner = typeStr.slice(prefix.length, -1).trim();
      if (!inner) throw new Error(`${collection} requires a type argument.`);

      if (collection === 'Map') {
        const commaIndex = findTopLevelComma(inner);
        if (commaIndex < 0) {
          throw new Error('Map requires both a key type and a value type.');
        }
        return {
          base: 'Map',
          keyType: parseType(inner.slice(0, commaIndex)),
          valueType: parseType(inner.slice(commaIndex + 1)),
        };
      }

      return { base: collection, elementType: parseType(inner) };
    }
  }

  return { base: typeStr };
}

function findTopLevelComma(value) {
  let depth = 0;
  for (let index = 0; index < value.length; index += 1) {
    if (value[index] === '<') depth += 1;
    if (value[index] === '>') depth -= 1;
    if (value[index] === ',' && depth === 0) return index;
  }
  return -1;
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function ensureArray(value) {
  if (value === null || value === undefined) return [];
  return Array.isArray(value) ? value : [value];
}

function ensureEntries(value) {
  return isPlainObject(value) ? Object.entries(value) : [];
}

function hasOwn(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key);
}

function assertIdentifier(value, label) {
  if (typeof value !== 'string' || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(value)) {
    throw new Error(`${label} must be a valid identifier.`);
  }
}

function quoteString(value) {
  return JSON.stringify(String(value));
}

function quoteChar(value, language) {
  const source = String(value);
  if ([...source].length !== 1) {
    throw new Error(`${language} char values must contain exactly one character.`);
  }

  const escaped = source
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/\t/g, '\\t');

  return `'${escaped}'`;
}

function numberLiteral(value, type) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`${type} values must be finite numbers.`);
  }
  return String(value);
}

function booleanLiteral(value, language) {
  if (typeof value !== 'boolean') {
    throw new Error('boolean values must be true or false.');
  }
  if (language === 'python') return value ? 'True' : 'False';
  return value ? 'true' : 'false';
}

function JAVA_TYPE_NAME(type, isGeneric = false) {
  const parsed = typeof type === 'string' ? parseType(type) : type;
  switch (parsed.base) {
    case 'int': return isGeneric ? 'Integer' : 'int';
    case 'long': return isGeneric ? 'Long' : 'long';
    case 'double': return isGeneric ? 'Double' : 'double';
    case 'boolean': return isGeneric ? 'Boolean' : 'boolean';
    case 'char': return isGeneric ? 'Character' : 'char';
    case 'string': return 'String';
    case 'Array': return `${JAVA_TYPE_NAME(parsed.elementType)}[]`;
    case 'List': return `List<${JAVA_TYPE_NAME(parsed.elementType, true)}>`;
    case 'Map': return `Map<${JAVA_TYPE_NAME(parsed.keyType, true)}, ${JAVA_TYPE_NAME(parsed.valueType, true)}>`;
    case 'Set': return `Set<${JAVA_TYPE_NAME(parsed.elementType, true)}>`;
    case 'ListNode': return 'ListNode';
    case 'TreeNode': return 'TreeNode';
    default: return parsed.base;
  }
}

function CPP_TYPE_NAME(type) {
  const parsed = typeof type === 'string' ? parseType(type) : type;
  switch (parsed.base) {
    case 'int': return 'int';
    case 'long': return 'long long';
    case 'double': return 'double';
    case 'boolean': return 'bool';
    case 'char': return 'char';
    case 'string': return 'string';
    case 'Array':
    case 'List': return `vector<${CPP_TYPE_NAME(parsed.elementType)}>`;
    case 'Map': return `unordered_map<${CPP_TYPE_NAME(parsed.keyType)}, ${CPP_TYPE_NAME(parsed.valueType)}>`;
    case 'Set': return `unordered_set<${CPP_TYPE_NAME(parsed.elementType)}>`;
    case 'ListNode': return 'ListNode*';
    case 'TreeNode': return 'TreeNode*';
    default: return parsed.base;
  }
}

function GO_TYPE_NAME(type) {
  const parsed = typeof type === 'string' ? parseType(type) : type;
  switch (parsed.base) {
    case 'int': return 'int';
    case 'long': return 'int64';
    case 'double': return 'float64';
    case 'boolean': return 'bool';
    case 'char': return 'byte';
    case 'string': return 'string';
    case 'Array':
    case 'List': return `[]${GO_TYPE_NAME(parsed.elementType)}`;
    case 'Map': return `map[${GO_TYPE_NAME(parsed.keyType)}]${GO_TYPE_NAME(parsed.valueType)}`;
    case 'Set': return `map[${GO_TYPE_NAME(parsed.elementType)}]struct{}`;
    case 'ListNode': return '*ListNode';
    case 'TreeNode': return '*TreeNode';
    default: return parsed.base;
  }
}

function JAVA_LITERAL(type, value) {
  const parsed = typeof type === 'string' ? parseType(type) : type;
  if (value === null || value === undefined) return 'null';

  switch (parsed.base) {
    case 'int':
    case 'long':
    case 'double': return numberLiteral(value, parsed.base);
    case 'boolean': return booleanLiteral(value, 'java');
    case 'char': return quoteChar(value, 'Java');
    case 'string': return quoteString(value);
    case 'Array': {
      const elements = ensureArray(value)
        .map(item => JAVA_LITERAL(parsed.elementType, item))
        .join(', ');
      return `new ${JAVA_TYPE_NAME(parsed.elementType)}[]{${elements}}`;
    }
    case 'List': {
      const elements = ensureArray(value)
        .map(item => JAVA_LITERAL(parsed.elementType, item))
        .join(', ');
      const listType = JAVA_TYPE_NAME(parsed.elementType, true);
      return `new ArrayList<${listType}>(Arrays.asList(${elements}))`;
    }
    case 'Map': {
      const mapType = JAVA_TYPE_NAME(parsed);
      const puts = ensureEntries(value)
        .map(([key, item]) => `put(${JAVA_LITERAL(parsed.keyType, key)}, ${JAVA_LITERAL(parsed.valueType, item)});`)
        .join(' ');
      return `new LinkedHashMap<${JAVA_TYPE_NAME(parsed.keyType, true)}, ${JAVA_TYPE_NAME(parsed.valueType, true)}>() {{ ${puts} }}`;
    }
    case 'Set': {
      const elements = ensureArray(value)
        .map(item => JAVA_LITERAL(parsed.elementType, item))
        .join(', ');
      return `new LinkedHashSet<${JAVA_TYPE_NAME(parsed.elementType, true)}>(Arrays.asList(${elements}))`;
    }
    case 'ListNode': {
      const items = ensureArray(value).map(item => numberLiteral(item, 'ListNode')).join(', ');
      return `ListNode.deserialize(new int[]{${items}})`;
    }
    case 'TreeNode': {
      const items = ensureArray(value)
        .map(item => item === null ? 'null' : numberLiteral(item, 'TreeNode'))
        .join(', ');
      return `TreeNode.deserialize(new Integer[]{${items}})`;
    }
    default: return quoteString(value);
  }
}

function PYTHON_LITERAL(type, value) {
  const parsed = typeof type === 'string' ? parseType(type) : type;
  if (value === null || value === undefined) return 'None';

  switch (parsed.base) {
    case 'int':
    case 'long':
    case 'double': return numberLiteral(value, parsed.base);
    case 'boolean': return booleanLiteral(value, 'python');
    case 'char':
    case 'string': return quoteString(value);
    case 'Array':
    case 'List': return `[${ensureArray(value).map(item => PYTHON_LITERAL(parsed.elementType, item)).join(', ')}]`;
    case 'Map': return `{${ensureEntries(value).map(([key, item]) => `${PYTHON_LITERAL(parsed.keyType, key)}: ${PYTHON_LITERAL(parsed.valueType, item)}`).join(', ')}}`;
    case 'Set': {
      const items = ensureArray(value).map(item => PYTHON_LITERAL(parsed.elementType, item)).join(', ');
      return items ? `{${items}}` : 'set()';
    }
    case 'ListNode': return `ListNode.deserialize(${JSON.stringify(ensureArray(value))})`;
    case 'TreeNode': return `TreeNode.deserialize(${JSON.stringify(ensureArray(value))})`;
    default: return quoteString(value);
  }
}

function JS_LITERAL(type, value) {
  const parsed = typeof type === 'string' ? parseType(type) : type;
  if (value === null || value === undefined) return 'null';

  switch (parsed.base) {
    case 'Map': return `new Map(${JSON.stringify(ensureEntries(value))})`;
    case 'Set': return `new Set(${JSON.stringify(ensureArray(value))})`;
    case 'ListNode': return `ListNode.deserialize(${JSON.stringify(ensureArray(value))})`;
    case 'TreeNode': return `TreeNode.deserialize(${JSON.stringify(ensureArray(value))})`;
    default: return JSON.stringify(value);
  }
}

function CPP_LITERAL(type, value) {
  const parsed = typeof type === 'string' ? parseType(type) : type;
  if (value === null || value === undefined) return 'nullptr';

  switch (parsed.base) {
    case 'int':
    case 'long':
    case 'double': return numberLiteral(value, parsed.base);
    case 'boolean': return booleanLiteral(value, 'cpp');
    case 'char': return quoteChar(value, 'C++');
    case 'string': return quoteString(value);
    case 'Array':
    case 'List': return `{${ensureArray(value).map(item => CPP_LITERAL(parsed.elementType, item)).join(', ')}}`;
    case 'Map': return `{${ensureEntries(value).map(([key, item]) => `{${CPP_LITERAL(parsed.keyType, key)}, ${CPP_LITERAL(parsed.valueType, item)}}`).join(', ')}}`;
    case 'Set': return `{${ensureArray(value).map(item => CPP_LITERAL(parsed.elementType, item)).join(', ')}}`;
    case 'ListNode': return `ListNode::deserialize(vector<int>{${ensureArray(value).map(item => numberLiteral(item, 'ListNode')).join(', ')}})`;
    case 'TreeNode': {
      const values = ensureArray(value)
        .map(item => quoteString(item === null ? 'null' : String(item)))
        .join(', ');
      return `TreeNode::deserialize(vector<string>{${values}})`;
    }
    default: return quoteString(value);
  }
}

function GO_LITERAL(type, value) {
  const parsed = typeof type === 'string' ? parseType(type) : type;
  if (value === null || value === undefined) return 'nil';

  switch (parsed.base) {
    case 'int':
    case 'long':
    case 'double': return numberLiteral(value, parsed.base);
    case 'boolean': return booleanLiteral(value, 'go');
    case 'char': return quoteChar(value, 'Go');
    case 'string': return quoteString(value);
    case 'Array':
    case 'List': return `${GO_TYPE_NAME(parsed)}{${ensureArray(value).map(item => GO_LITERAL(parsed.elementType, item)).join(', ')}}`;
    case 'Map': return `${GO_TYPE_NAME(parsed)}{${ensureEntries(value).map(([key, item]) => `${GO_LITERAL(parsed.keyType, key)}: ${GO_LITERAL(parsed.valueType, item)}`).join(', ')}}`;
    case 'Set': return `${GO_TYPE_NAME(parsed)}{${ensureArray(value).map(item => `${GO_LITERAL(parsed.elementType, item)}: struct{}{}`).join(', ')}}`;
    case 'ListNode': return `DeserializeListNode([]int{${ensureArray(value).map(item => numberLiteral(item, 'ListNode')).join(', ')}})`;
    case 'TreeNode': {
      const values = ensureArray(value)
        .map(item => quoteString(item === null ? 'null' : String(item)))
        .join(', ');
      return `DeserializeTreeNode([]string{${values}})`;
    }
    default: return quoteString(value);
  }
}

const JAVA_HELPERS = `
class ListNode {
    int val;
    ListNode next;
    ListNode(int value) { val = value; }
    static ListNode deserialize(int[] values) {
        if (values == null || values.length == 0) return null;
        ListNode head = new ListNode(values[0]);
        ListNode current = head;
        for (int index = 1; index < values.length; index++) {
            current.next = new ListNode(values[index]);
            current = current.next;
        }
        return head;
    }
    static boolean equals(ListNode left, ListNode right) {
        while (left != null && right != null) {
            if (left.val != right.val) return false;
            left = left.next;
            right = right.next;
        }
        return left == null && right == null;
    }
    static String serialize(ListNode head) {
        List<String> values = new ArrayList<>();
        while (head != null) {
            values.add(String.valueOf(head.val));
            head = head.next;
        }
        return "[" + String.join(",", values) + "]";
    }
}

class TreeNode {
    int val;
    TreeNode left;
    TreeNode right;
    TreeNode(int value) { val = value; }
    static TreeNode deserialize(Integer[] values) {
        if (values == null || values.length == 0 || values[0] == null) return null;
        TreeNode root = new TreeNode(values[0]);
        Queue<TreeNode> queue = new LinkedList<>();
        queue.add(root);
        int index = 1;
        while (!queue.isEmpty() && index < values.length) {
            TreeNode current = queue.remove();
            if (index < values.length && values[index] != null) {
                current.left = new TreeNode(values[index]);
                queue.add(current.left);
            }
            index++;
            if (index < values.length && values[index] != null) {
                current.right = new TreeNode(values[index]);
                queue.add(current.right);
            }
            index++;
        }
        return root;
    }
    static boolean equals(TreeNode left, TreeNode right) {
        if (left == null || right == null) return left == right;
        return left.val == right.val && equals(left.left, right.left) && equals(left.right, right.right);
    }
    static String serialize(TreeNode root) {
        if (root == null) return "[]";
        List<String> values = new ArrayList<>();
        Queue<TreeNode> queue = new LinkedList<>();
        queue.add(root);
        while (!queue.isEmpty()) {
            TreeNode current = queue.remove();
            if (current == null) values.add("null");
            else {
                values.add(String.valueOf(current.val));
                queue.add(current.left);
                queue.add(current.right);
            }
        }
        while (!values.isEmpty() && values.get(values.size() - 1).equals("null")) {
            values.remove(values.size() - 1);
        }
        return "[" + String.join(",", values) + "]";
    }
}

class Harness {
    static String format(Object value) {
        if (value == null) return "null";
        if (value instanceof int[]) return Arrays.toString((int[]) value);
        if (value instanceof long[]) return Arrays.toString((long[]) value);
        if (value instanceof double[]) return Arrays.toString((double[]) value);
        if (value instanceof boolean[]) return Arrays.toString((boolean[]) value);
        if (value instanceof char[]) return Arrays.toString((char[]) value);
        if (value instanceof Object[]) return Arrays.deepToString((Object[]) value);
        if (value instanceof ListNode) return ListNode.serialize((ListNode) value);
        if (value instanceof TreeNode) return TreeNode.serialize((TreeNode) value);
        return String.valueOf(value);
    }
    static void emit(int index, boolean passed, Object actual) {
        String encoded = Base64.getEncoder().encodeToString(format(actual).getBytes(StandardCharsets.UTF_8));
        System.out.println("__RESULT__|" + index + "|" + (passed ? "PASS" : "FAIL") + "|" + encoded);
    }
}
`;

const PYTHON_HELPERS = `
import base64
import json

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

    @staticmethod
    def deserialize(values):
        if not values:
            return None
        head = ListNode(values[0])
        current = head
        for value in values[1:]:
            current.next = ListNode(value)
            current = current.next
        return head

    @staticmethod
    def equals(left, right):
        while left is not None and right is not None:
            if left.val != right.val:
                return False
            left, right = left.next, right.next
        return left is None and right is None

    @staticmethod
    def serialize(head):
        values = []
        while head is not None:
            values.append(head.val)
            head = head.next
        return json.dumps(values, separators=(',', ':'))

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

    @staticmethod
    def deserialize(values):
        if not values or values[0] is None:
            return None
        root = TreeNode(values[0])
        queue = [root]
        index = 1
        while queue and index < len(values):
            current = queue.pop(0)
            if index < len(values) and values[index] is not None:
                current.left = TreeNode(values[index])
                queue.append(current.left)
            index += 1
            if index < len(values) and values[index] is not None:
                current.right = TreeNode(values[index])
                queue.append(current.right)
            index += 1
        return root

    @staticmethod
    def equals(left, right):
        if left is None or right is None:
            return left is right
        return (left.val == right.val and
                TreeNode.equals(left.left, right.left) and
                TreeNode.equals(left.right, right.right))

    @staticmethod
    def serialize(root):
        if root is None:
            return '[]'
        values, queue = [], [root]
        while queue:
            current = queue.pop(0)
            if current is None:
                values.append(None)
            else:
                values.append(current.val)
                queue.append(current.left)
                queue.append(current.right)
        while values and values[-1] is None:
            values.pop()
        return json.dumps(values, separators=(',', ':'))

def format_value(value):
    if isinstance(value, ListNode):
        return ListNode.serialize(value)
    if isinstance(value, TreeNode):
        return TreeNode.serialize(value)
    if isinstance(value, set):
        return json.dumps(sorted(value, key=repr), default=str, separators=(',', ':'))
    try:
        return json.dumps(value, default=str, sort_keys=True, separators=(',', ':'))
    except (TypeError, ValueError):
        return str(value)

def emit_result(index, passed, actual):
    encoded = base64.b64encode(format_value(actual).encode('utf-8')).decode('ascii')
    print(f'__RESULT__|{index}|{"PASS" if passed else "FAIL"}|{encoded}')
`;

const CPP_HELPERS = `
#include <algorithm>
#include <cstdint>
#include <iostream>
#include <queue>
#include <sstream>
#include <string>
#include <unordered_map>
#include <unordered_set>
#include <vector>

using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    explicit ListNode(int value) : val(value), next(nullptr) {}
    static ListNode* deserialize(const vector<int>& values) {
        if (values.empty()) return nullptr;
        ListNode* head = new ListNode(values[0]);
        ListNode* current = head;
        for (size_t index = 1; index < values.size(); ++index) {
            current->next = new ListNode(values[index]);
            current = current->next;
        }
        return head;
    }
    static bool equals(ListNode* left, ListNode* right) {
        while (left && right) {
            if (left->val != right->val) return false;
            left = left->next;
            right = right->next;
        }
        return left == nullptr && right == nullptr;
    }
    static string serialize(ListNode* head) {
        string result = "[";
        for (ListNode* current = head; current; current = current->next) {
            if (current != head) result += ",";
            result += to_string(current->val);
        }
        return result + "]";
    }
};

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    explicit TreeNode(int value) : val(value), left(nullptr), right(nullptr) {}
    static TreeNode* deserialize(const vector<string>& values) {
        if (values.empty() || values[0] == "null") return nullptr;
        TreeNode* root = new TreeNode(stoi(values[0]));
        queue<TreeNode*> pending;
        pending.push(root);
        size_t index = 1;
        while (!pending.empty() && index < values.size()) {
            TreeNode* current = pending.front();
            pending.pop();
            if (index < values.size() && values[index] != "null") {
                current->left = new TreeNode(stoi(values[index]));
                pending.push(current->left);
            }
            ++index;
            if (index < values.size() && values[index] != "null") {
                current->right = new TreeNode(stoi(values[index]));
                pending.push(current->right);
            }
            ++index;
        }
        return root;
    }
    static bool equals(TreeNode* left, TreeNode* right) {
        if (!left || !right) return left == right;
        return left->val == right->val && equals(left->left, right->left) && equals(left->right, right->right);
    }
    static string serialize(TreeNode* root) {
        if (!root) return "[]";
        vector<string> values;
        queue<TreeNode*> pending;
        pending.push(root);
        while (!pending.empty()) {
            TreeNode* current = pending.front();
            pending.pop();
            if (!current) values.push_back("null");
            else {
                values.push_back(to_string(current->val));
                pending.push(current->left);
                pending.push(current->right);
            }
        }
        while (!values.empty() && values.back() == "null") values.pop_back();
        string result = "[";
        for (size_t index = 0; index < values.size(); ++index) {
            if (index) result += ",";
            result += values[index];
        }
        return result + "]";
    }
};

template <typename T>
string format_value(const T& value) {
    ostringstream stream;
    stream << value;
    return stream.str();
}

template <typename T>
string format_value(const vector<T>& values) {
    string result = "[";
    for (size_t index = 0; index < values.size(); ++index) {
        if (index) result += ",";
        result += format_value(values[index]);
    }
    return result + "]";
}

inline string format_value(ListNode* value) { return ListNode::serialize(value); }
inline string format_value(TreeNode* value) { return TreeNode::serialize(value); }

template <typename K, typename V>
string format_value(const unordered_map<K, V>& values) {
    string result = "{";
    bool first = true;
    for (const auto& entry : values) {
        if (!first) result += ",";
        first = false;
        result += format_value(entry.first) + ":" + format_value(entry.second);
    }
    return result + "}";
}

template <typename T>
string format_value(const unordered_set<T>& values) {
    string result = "{";
    bool first = true;
    for (const auto& value : values) {
        if (!first) result += ",";
        first = false;
        result += format_value(value);
    }
    return result + "}";
}

string base64_encode(const string& input) {
    static const char table[] = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    string output;
    uint32_t accumulator = 0;
    int bits = -6;
    for (unsigned char character : input) {
        accumulator = (accumulator << 8) + character;
        bits += 8;
        while (bits >= 0) {
            output.push_back(table[(accumulator >> bits) & 0x3F]);
            bits -= 6;
        }
    }
    if (bits > -6) output.push_back(table[((accumulator << 8) >> (bits + 8)) & 0x3F]);
    while (output.size() % 4) output.push_back('=');
    return output;
}

void emit_result(int index, bool passed, const string& actual) {
    cout << "__RESULT__|" << index << "|" << (passed ? "PASS" : "FAIL")
         << "|" << base64_encode(actual) << endl;
}
`;

const JS_HELPERS = `
function ListNode(val, next) {
    this.val = val === undefined ? 0 : val;
    this.next = next === undefined ? null : next;
}
ListNode.deserialize = function(values) {
    if (!values || values.length === 0) return null;
    const head = new ListNode(values[0]);
    let current = head;
    for (let index = 1; index < values.length; index += 1) {
        current.next = new ListNode(values[index]);
        current = current.next;
    }
    return head;
};
ListNode.equals = function(left, right) {
    while (left && right) {
        if (left.val !== right.val) return false;
        left = left.next;
        right = right.next;
    }
    return !left && !right;
};
ListNode.serialize = function(head) {
    const values = [];
    while (head) {
        values.push(head.val);
        head = head.next;
    }
    return JSON.stringify(values);
};

function TreeNode(val, left, right) {
    this.val = val === undefined ? 0 : val;
    this.left = left === undefined ? null : left;
    this.right = right === undefined ? null : right;
}
TreeNode.deserialize = function(values) {
    if (!values || values.length === 0 || values[0] === null) return null;
    const root = new TreeNode(values[0]);
    const queue = [root];
    let index = 1;
    while (queue.length && index < values.length) {
        const current = queue.shift();
        if (index < values.length && values[index] !== null) {
            current.left = new TreeNode(values[index]);
            queue.push(current.left);
        }
        index += 1;
        if (index < values.length && values[index] !== null) {
            current.right = new TreeNode(values[index]);
            queue.push(current.right);
        }
        index += 1;
    }
    return root;
};
TreeNode.equals = function(left, right) {
    if (!left || !right) return left === right;
    return left.val === right.val && TreeNode.equals(left.left, right.left) && TreeNode.equals(left.right, right.right);
};
TreeNode.serialize = function(root) {
    if (!root) return '[]';
    const values = [];
    const queue = [root];
    while (queue.length) {
        const current = queue.shift();
        if (!current) values.push(null);
        else {
            values.push(current.val);
            queue.push(current.left);
            queue.push(current.right);
        }
    }
    while (values.length && values[values.length - 1] === null) values.pop();
    return JSON.stringify(values);
};

function deepEquals(left, right) {
    if (Object.is(left, right)) return true;
    if (left instanceof ListNode && right instanceof ListNode) return ListNode.equals(left, right);
    if (left instanceof TreeNode && right instanceof TreeNode) return TreeNode.equals(left, right);
    if (left instanceof Map && right instanceof Map) {
        if (left.size !== right.size) return false;
        for (const [key, value] of left) {
            if (!right.has(key) || !deepEquals(value, right.get(key))) return false;
        }
        return true;
    }
    if (left instanceof Set && right instanceof Set) {
        if (left.size !== right.size) return false;
        for (const value of left) if (!right.has(value)) return false;
        return true;
    }
    if (Array.isArray(left) && Array.isArray(right)) {
        return left.length === right.length && left.every((value, index) => deepEquals(value, right[index]));
    }
    return false;
}

function formatValue(value) {
    if (value instanceof ListNode) return ListNode.serialize(value);
    if (value instanceof TreeNode) return TreeNode.serialize(value);
    if (value instanceof Map) return JSON.stringify(Array.from(value.entries()));
    if (value instanceof Set) return JSON.stringify(Array.from(value.values()));
    const formatted = JSON.stringify(value);
    return formatted === undefined ? String(value) : formatted;
}

function emitResult(index, passed, actual) {
    const encoded = Buffer.from(formatValue(actual), 'utf8').toString('base64');
    console.log('__RESULT__|' + index + '|' + (passed ? 'PASS' : 'FAIL') + '|' + encoded);
}
`;

const GO_HELPERS = `
package main

import (
    "encoding/base64"
    "fmt"
    "reflect"
    "strconv"
    "strings"
)

type ListNode struct {
    Val int
    Next *ListNode
}

func DeserializeListNode(values []int) *ListNode {
    if len(values) == 0 { return nil }
    head := &ListNode{Val: values[0]}
    current := head
    for _, value := range values[1:] {
        current.Next = &ListNode{Val: value}
        current = current.Next
    }
    return head
}

func SerializeListNode(head *ListNode) string {
    values := []string{}
    for head != nil {
        values = append(values, strconv.Itoa(head.Val))
        head = head.Next
    }
    return "[" + strings.Join(values, ",") + "]"
}

type TreeNode struct {
    Val int
    Left *TreeNode
    Right *TreeNode
}

func DeserializeTreeNode(values []string) *TreeNode {
    if len(values) == 0 || values[0] == "null" { return nil }
    rootValue, _ := strconv.Atoi(values[0])
    root := &TreeNode{Val: rootValue}
    queue := []*TreeNode{root}
    index := 1
    for len(queue) > 0 && index < len(values) {
        current := queue[0]
        queue = queue[1:]
        if index < len(values) && values[index] != "null" {
            value, _ := strconv.Atoi(values[index])
            current.Left = &TreeNode{Val: value}
            queue = append(queue, current.Left)
        }
        index++
        if index < len(values) && values[index] != "null" {
            value, _ := strconv.Atoi(values[index])
            current.Right = &TreeNode{Val: value}
            queue = append(queue, current.Right)
        }
        index++
    }
    return root
}

func SerializeTreeNode(root *TreeNode) string {
    if root == nil { return "[]" }
    values := []string{}
    queue := []*TreeNode{root}
    for len(queue) > 0 {
        current := queue[0]
        queue = queue[1:]
        if current == nil {
            values = append(values, "null")
        } else {
            values = append(values, strconv.Itoa(current.Val))
            queue = append(queue, current.Left, current.Right)
        }
    }
    for len(values) > 0 && values[len(values)-1] == "null" {
        values = values[:len(values)-1]
    }
    return "[" + strings.Join(values, ",") + "]"
}

func FormatValue(value interface{}) string {
    if list, ok := value.(*ListNode); ok { return SerializeListNode(list) }
    if tree, ok := value.(*TreeNode); ok { return SerializeTreeNode(tree) }
    return fmt.Sprintf("%v", value)
}

func DeepEqual(left interface{}, right interface{}) bool {
    return reflect.DeepEqual(left, right)
}

func EmitResult(index int, passed bool, actual interface{}) {
    encoded := base64.StdEncoding.EncodeToString([]byte(FormatValue(actual)))
    status := "FAIL"
    if passed { status = "PASS" }
    fmt.Printf("__RESULT__|%d|%s|%s\\n", index, status, encoded)
}
`;

function validateSignature(signature) {
  if (!signature || typeof signature !== 'object') {
    throw new Error('A problem signature is required.');
  }

  const { functionName, params, returnType } = signature;
  assertIdentifier(functionName, 'signature.functionName');
  if (!Array.isArray(params)) {
    throw new Error('signature.params must be an array.');
  }
  if (typeof returnType !== 'string' || !returnType.trim()) {
    throw new Error('signature.returnType is required.');
  }

  const names = new Set();
  for (const parameter of params) {
    if (!parameter || typeof parameter !== 'object') {
      throw new Error('Every signature parameter must be an object.');
    }
    assertIdentifier(parameter.name, 'signature parameter name');
    parseType(parameter.type);
    if (names.has(parameter.name)) {
      throw new Error(`Duplicate signature parameter: ${parameter.name}.`);
    }
    names.add(parameter.name);
  }

  if (returnType !== 'void') parseType(returnType);
}

function getActualParameter(signature) {
  if (signature.returnType !== 'void') return null;
  const requested = signature.outputFrom || signature.mutates?.[0] || signature.params[0]?.name;
  const parameter = signature.params.find(item => item.name === requested);
  if (!parameter) {
    throw new Error('A void signature must identify a mutable output parameter with outputFrom or mutates.');
  }
  return parameter;
}

function validateTestCases(testCases, signature) {
  if (!Array.isArray(testCases) || testCases.length === 0) {
    throw new Error('At least one test case is required.');
  }

  testCases.forEach((testCase, index) => {
    if (!isPlainObject(testCase)) {
      throw new Error(`Test case ${index + 1} must be an object.`);
    }
    if (!hasOwn(testCase, 'expected')) {
      throw new Error(`Test case ${index + 1} is missing expected.`);
    }
    signature.params.forEach(parameter => {
      if (!hasOwn(testCase, parameter.name)) {
        throw new Error(`Test case ${index + 1} is missing parameter ${parameter.name}.`);
      }
    });
  });
}

function outputType(signature) {
  const mutated = getActualParameter(signature);
  return mutated ? mutated.type : signature.returnType;
}

function javaComparison(type, actual, expected) {
  const parsed = parseType(type);
  if (parsed.base === 'ListNode') return `ListNode.equals(${actual}, ${expected})`;
  if (parsed.base === 'TreeNode') return `TreeNode.equals(${actual}, ${expected})`;
  if (parsed.base === 'Array') return `Arrays.deepEquals(new Object[]{${actual}}, new Object[]{${expected}})`;
  return `Objects.equals(${actual}, ${expected})`;
}

function pythonComparison(type, actual, expected) {
  const parsed = parseType(type);
  if (parsed.base === 'ListNode') return `ListNode.equals(${actual}, ${expected})`;
  if (parsed.base === 'TreeNode') return `TreeNode.equals(${actual}, ${expected})`;
  return `${actual} == ${expected}`;
}

function cppComparison(type, actual, expected) {
  const parsed = parseType(type);
  if (parsed.base === 'ListNode') return `ListNode::equals(${actual}, ${expected})`;
  if (parsed.base === 'TreeNode') return `TreeNode::equals(${actual}, ${expected})`;
  return `${actual} == ${expected}`;
}

function extractJavaImports(code) {
  const imports = [];
  const source = String(code).replace(/^\s*import\s+[^;]+;\s*$/gm, line => {
    imports.push(line.trim());
    return '';
  });
  return { imports: [...new Set(imports)].join('\n'), source };
}

function normalizeJavaSolution(code) {
  return String(code).replace(/\bpublic\s+class\s+Solution\b/g, 'class Solution');
}

function buildJava(code, testCases, signature) {
  const { functionName, params, returnType } = signature;
  const mutated = getActualParameter(signature);
  const actualType = outputType(signature);
  const { imports, source } = extractJavaImports(code);

  const callSites = testCases.map((testCase, testIndex) => {
    const variables = params.map((parameter, parameterIndex) => {
      const name = `arg${testIndex}_${parameterIndex}`;
      return `${JAVA_TYPE_NAME(parameter.type)} ${name} = ${JAVA_LITERAL(parameter.type, testCase[parameter.name])};`;
    });
    const args = params.map((_, parameterIndex) => `arg${testIndex}_${parameterIndex}`).join(', ');
    const actual = `actual${testIndex}`;
    const expected = `expected${testIndex}`;
    const invocation = mutated
      ? `sol.${functionName}(${args});\n            ${JAVA_TYPE_NAME(actualType)} ${actual} = arg${testIndex}_${params.findIndex(parameter => parameter.name === mutated.name)};`
      : `${JAVA_TYPE_NAME(actualType)} ${actual} = sol.${functionName}(${args});`;

    return `
        {
            ${variables.join('\n            ')}
            ${invocation}
            ${JAVA_TYPE_NAME(actualType)} ${expected} = ${JAVA_LITERAL(actualType, testCase.expected)};
            boolean passed${testIndex} = ${javaComparison(actualType, actual, expected)};
            Harness.emit(${testIndex}, passed${testIndex}, ${actual});
        }`;
  }).join('\n');

  return `
import java.nio.charset.StandardCharsets;
import java.util.*;
${imports}
${JAVA_HELPERS}
${normalizeJavaSolution(source)}

public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
${callSites}
    }
}
`;
}

function buildPython(code, testCases, signature) {
  const { functionName, params } = signature;
  const mutated = getActualParameter(signature);
  const actualType = outputType(signature);

  const callSites = testCases.map((testCase, testIndex) => {
    const variables = params.map((parameter, parameterIndex) => {
      return `arg${testIndex}_${parameterIndex} = ${PYTHON_LITERAL(parameter.type, testCase[parameter.name])}`;
    });
    const args = params.map((_, parameterIndex) => `arg${testIndex}_${parameterIndex}`).join(', ');
    const actual = `actual${testIndex}`;
    const expected = `expected${testIndex}`;
    const invocation = mutated
      ? `sol.${functionName}(${args})\n${actual} = arg${testIndex}_${params.findIndex(parameter => parameter.name === mutated.name)}`
      : `${actual} = sol.${functionName}(${args})`;

    return `
${variables.join('\n')}
${invocation}
${expected} = ${PYTHON_LITERAL(actualType, testCase.expected)}
passed${testIndex} = ${pythonComparison(actualType, actual, expected)}
emit_result(${testIndex}, passed${testIndex}, ${actual})`;
  }).join('\n');

  return `
${PYTHON_HELPERS}

${code}

sol = Solution()
${callSites}
`;
}

function buildCpp(code, testCases, signature) {
  const { functionName, params } = signature;
  const mutated = getActualParameter(signature);
  const actualType = outputType(signature);

  const callSites = testCases.map((testCase, testIndex) => {
    const variables = params.map((parameter, parameterIndex) => {
      return `${CPP_TYPE_NAME(parameter.type)} arg${testIndex}_${parameterIndex} = ${CPP_LITERAL(parameter.type, testCase[parameter.name])};`;
    });
    const args = params.map((_, parameterIndex) => `arg${testIndex}_${parameterIndex}`).join(', ');
    const actual = `actual${testIndex}`;
    const expected = `expected${testIndex}`;
    const invocation = mutated
      ? `sol.${functionName}(${args});\n        ${CPP_TYPE_NAME(actualType)} ${actual} = arg${testIndex}_${params.findIndex(parameter => parameter.name === mutated.name)};`
      : `${CPP_TYPE_NAME(actualType)} ${actual} = sol.${functionName}(${args});`;

    return `
    {
        ${variables.join('\n        ')}
        ${invocation}
        ${CPP_TYPE_NAME(actualType)} ${expected} = ${CPP_LITERAL(actualType, testCase.expected)};
        bool passed${testIndex} = ${cppComparison(actualType, actual, expected)};
        emit_result(${testIndex}, passed${testIndex}, format_value(${actual}));
    }`;
  }).join('\n');

  return `
${CPP_HELPERS}

${code}

int main() {
    Solution sol;
${callSites}
    return 0;
}
`;
}

function buildJavaScript(code, testCases, signature) {
  const { functionName, params } = signature;
  const mutated = getActualParameter(signature);

  const callSites = testCases.map((testCase, testIndex) => {
    const variables = params.map((parameter, parameterIndex) => {
      return `const arg${testIndex}_${parameterIndex} = ${JS_LITERAL(parameter.type, testCase[parameter.name])};`;
    });
    const args = params.map((_, parameterIndex) => `arg${testIndex}_${parameterIndex}`).join(', ');
    const actual = `actual${testIndex}`;
    const expected = `expected${testIndex}`;
    const invocation = mutated
      ? `${functionName}(${args});\n    const ${actual} = arg${testIndex}_${params.findIndex(parameter => parameter.name === mutated.name)};`
      : `const ${actual} = ${functionName}(${args});`;

    return `
{
    ${variables.join('\n    ')}
    ${invocation}
    const ${expected} = ${JS_LITERAL(outputType(signature), testCase.expected)};
    const passed${testIndex} = deepEquals(${actual}, ${expected});
    emitResult(${testIndex}, passed${testIndex}, ${actual});
}`;
  }).join('\n');

  return `
${JS_HELPERS}

${code}

${callSites}
`;
}

function buildGo(code, testCases, signature) {
  const { functionName, params } = signature;
  const mutated = getActualParameter(signature);
  const actualType = outputType(signature);

  const callSites = testCases.map((testCase, testIndex) => {
    const variables = params.map((parameter, parameterIndex) => {
      return `arg${testIndex}_${parameterIndex} := ${GO_LITERAL(parameter.type, testCase[parameter.name])}`;
    });
    const args = params.map((_, parameterIndex) => `arg${testIndex}_${parameterIndex}`).join(', ');
    const actual = `actual${testIndex}`;
    const expected = `expected${testIndex}`;
    const invocation = mutated
      ? `${functionName}(${args})\n        ${actual} := arg${testIndex}_${params.findIndex(parameter => parameter.name === mutated.name)}`
      : `${actual} := ${functionName}(${args})`;

    return `
    {
        ${variables.join('\n        ')}
        ${invocation}
        ${expected} := ${GO_LITERAL(actualType, testCase.expected)}
        EmitResult(${testIndex}, DeepEqual(${actual}, ${expected}), ${actual})
    }`;
  }).join('\n');

  return `
${GO_HELPERS}

${code}

func main() {
${callSites}
}
`;
}

function buildGenericRunnable(language, code, testCases, signature) {
  if (typeof code !== 'string' || !code.trim()) {
    throw new Error('Solution code must be a non-empty string.');
  }

  validateSignature(signature);
  validateTestCases(testCases, signature);

  switch (String(language).trim().toLowerCase()) {
    case 'java': return buildJava(code, testCases, signature);
    case 'python': return buildPython(code, testCases, signature);
    case 'cpp':
    case 'c++': return buildCpp(code, testCases, signature);
    case 'javascript':
    case 'js': return buildJavaScript(code, testCases, signature);
    case 'go': return buildGo(code, testCases, signature);
    default: throw new Error(`Language ${language} is not supported.`);
  }
}

module.exports = { buildGenericRunnable };
