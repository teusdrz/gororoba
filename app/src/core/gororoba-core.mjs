//region block: polyfills
if (typeof Math.imul === 'undefined') {
  Math.imul = function imul(a, b) {
    return (a & 4.29490176E9) * (b & 65535) + (a & 65535) * (b | 0) | 0;
  };
}
if (typeof ArrayBuffer.isView === 'undefined') {
  ArrayBuffer.isView = function (a) {
    return a != null && a.__proto__ != null && a.__proto__.__proto__ === Int8Array.prototype.__proto__;
  };
}
if (typeof Array.prototype.fill === 'undefined') {
  // Polyfill from https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/fill#Polyfill
  Object.defineProperty(Array.prototype, 'fill', {value: function (value) {
    // Steps 1-2.
    if (this == null) {
      throw new TypeError('this is null or not defined');
    }
    var O = Object(this); // Steps 3-5.
    var len = O.length >>> 0; // Steps 6-7.
    var start = arguments[1];
    var relativeStart = start >> 0; // Step 8.
    var k = relativeStart < 0 ? Math.max(len + relativeStart, 0) : Math.min(relativeStart, len); // Steps 9-10.
    var end = arguments[2];
    var relativeEnd = end === undefined ? len : end >> 0; // Step 11.
    var finalValue = relativeEnd < 0 ? Math.max(len + relativeEnd, 0) : Math.min(relativeEnd, len); // Step 12.
    while (k < finalValue) {
      O[k] = value;
      k++;
    }
    ; // Step 13.
    return O;
  }});
}
[Int8Array, Int16Array, Uint16Array, Int32Array, Float32Array, Float64Array].forEach(function (TypedArray) {
  if (typeof TypedArray.prototype.fill === 'undefined') {
    Object.defineProperty(TypedArray.prototype, 'fill', {value: Array.prototype.fill});
  }
});
if (typeof Math.clz32 === 'undefined') {
  Math.clz32 = function (log, LN2) {
    return function (x) {
      var asUint = x >>> 0;
      if (asUint === 0) {
        return 32;
      }
      return 31 - (log(asUint) / LN2 | 0) | 0; // the "| 0" acts like math.floor
    };
  }(Math.log, Math.LN2);
}
if (typeof Math.hypot === 'undefined') {
  Math.hypot = function () {
    var y = 0;
    var length = arguments.length;
    for (var i = 0; i < length; i++) {
      if (arguments[i] === Infinity || arguments[i] === -Infinity) {
        return Infinity;
      }
      y += arguments[i] * arguments[i];
    }
    return Math.sqrt(y);
  };
}
if (typeof String.prototype.startsWith === 'undefined') {
  Object.defineProperty(String.prototype, 'startsWith', {value: function (searchString, position) {
    position = position || 0;
    return this.lastIndexOf(searchString, position) === position;
  }});
}
//endregion
//region block: imports
var imul_0 = Math.imul;
var isView = ArrayBuffer.isView;
var clz32 = Math.clz32;
var hypot = Math.hypot;
//endregion
//region block: pre-declaration
initMetadataForInterface(CharSequence, 'CharSequence');
initMetadataForClass(Number_0, 'Number');
initMetadataForClass(asIterable$$inlined$Iterable$1);
initMetadataForClass(Char, 'Char');
initMetadataForInterface(Collection, 'Collection');
initMetadataForInterface(KtList, 'List', VOID, VOID, [Collection]);
initMetadataForInterface(Entry, 'Entry');
initMetadataForInterface(KtMap, 'Map');
initMetadataForInterface(KtSet, 'Set', VOID, VOID, [Collection]);
initMetadataForInterface(MutableIterable, 'MutableIterable');
initMetadataForCompanion(Companion);
initMetadataForClass(Enum, 'Enum');
initMetadataForCompanion(Companion_0);
initMetadataForClass(Long, 'Long', VOID, Number_0);
initMetadataForInterface(FunctionAdapter, 'FunctionAdapter');
initMetadataForObject(Digit, 'Digit');
initMetadataForInterface(Comparator, 'Comparator');
initMetadataForObject(Unit, 'Unit');
initMetadataForClass(AbstractCollection, 'AbstractCollection', VOID, VOID, [Collection]);
initMetadataForClass(AbstractMutableCollection, 'AbstractMutableCollection', VOID, AbstractCollection, [MutableIterable, Collection]);
initMetadataForClass(IteratorImpl, 'IteratorImpl');
initMetadataForClass(AbstractMutableList, 'AbstractMutableList', VOID, AbstractMutableCollection, [KtList, MutableIterable, Collection]);
initMetadataForClass(AbstractMap, 'AbstractMap', VOID, VOID, [KtMap]);
initMetadataForClass(AbstractMutableMap, 'AbstractMutableMap', VOID, AbstractMap, [KtMap]);
initMetadataForClass(AbstractMutableSet, 'AbstractMutableSet', VOID, AbstractMutableCollection, [KtSet, MutableIterable, Collection]);
initMetadataForCompanion(Companion_1);
initMetadataForInterface(RandomAccess, 'RandomAccess');
initMetadataForClass(ArrayList, 'ArrayList', ArrayList_init_$Create$, AbstractMutableList, [KtList, MutableIterable, Collection, RandomAccess]);
initMetadataForClass(HashMap, 'HashMap', HashMap_init_$Create$, AbstractMutableMap, [KtMap]);
initMetadataForClass(HashMapValues, 'HashMapValues', VOID, AbstractMutableCollection, [MutableIterable, Collection]);
initMetadataForClass(HashMapEntrySetBase, 'HashMapEntrySetBase', VOID, AbstractMutableSet, [KtSet, MutableIterable, Collection]);
initMetadataForClass(HashMapEntrySet, 'HashMapEntrySet', VOID, HashMapEntrySetBase);
initMetadataForClass(HashMapValuesDefault$iterator$1);
initMetadataForClass(HashMapValuesDefault, 'HashMapValuesDefault', VOID, AbstractMutableCollection);
initMetadataForClass(HashSet, 'HashSet', HashSet_init_$Create$, AbstractMutableSet, [KtSet, MutableIterable, Collection]);
initMetadataForCompanion(Companion_2);
initMetadataForClass(Itr, 'Itr');
initMetadataForClass(KeysItr, 'KeysItr', VOID, Itr);
initMetadataForClass(ValuesItr, 'ValuesItr', VOID, Itr);
initMetadataForClass(EntriesItr, 'EntriesItr', VOID, Itr);
initMetadataForClass(EntryRef, 'EntryRef', VOID, VOID, [Entry]);
function containsAllEntries(m) {
  var tmp$ret$0;
  $l$block_0: {
    // Inline function 'kotlin.collections.all' call
    var tmp;
    if (isInterface(m, Collection)) {
      tmp = m.isEmpty_y1axqb_k$();
    } else {
      tmp = false;
    }
    if (tmp) {
      tmp$ret$0 = true;
      break $l$block_0;
    }
    var _iterator__ex2g4s = m.iterator_jk1svi_k$();
    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
      var element = _iterator__ex2g4s.next_20eer_k$();
      // Inline function 'kotlin.js.unsafeCast' call
      // Inline function 'kotlin.js.asDynamic' call
      var entry = element;
      var tmp_0;
      if (!(entry == null) ? isInterface(entry, Entry) : false) {
        tmp_0 = this.containsOtherEntry_yvdc55_k$(entry);
      } else {
        tmp_0 = false;
      }
      if (!tmp_0) {
        tmp$ret$0 = false;
        break $l$block_0;
      }
    }
    tmp$ret$0 = true;
  }
  return tmp$ret$0;
}
initMetadataForInterface(InternalMap, 'InternalMap');
initMetadataForClass(InternalHashMap, 'InternalHashMap', InternalHashMap_init_$Create$, VOID, [InternalMap]);
initMetadataForClass(LinkedHashMap, 'LinkedHashMap', LinkedHashMap_init_$Create$, HashMap, [KtMap]);
initMetadataForClass(LinkedHashSet, 'LinkedHashSet', LinkedHashSet_init_$Create$, HashSet, [KtSet, MutableIterable, Collection]);
initMetadataForClass(Exception, 'Exception', Exception_init_$Create$, Error);
initMetadataForClass(RuntimeException, 'RuntimeException', RuntimeException_init_$Create$, Exception);
initMetadataForClass(UnsupportedOperationException, 'UnsupportedOperationException', UnsupportedOperationException_init_$Create$, RuntimeException);
initMetadataForClass(IllegalStateException, 'IllegalStateException', IllegalStateException_init_$Create$, RuntimeException);
initMetadataForClass(IllegalArgumentException, 'IllegalArgumentException', IllegalArgumentException_init_$Create$, RuntimeException);
initMetadataForClass(NoSuchElementException, 'NoSuchElementException', NoSuchElementException_init_$Create$, RuntimeException);
initMetadataForClass(IndexOutOfBoundsException, 'IndexOutOfBoundsException', IndexOutOfBoundsException_init_$Create$, RuntimeException);
initMetadataForClass(NumberFormatException, 'NumberFormatException', NumberFormatException_init_$Create$, IllegalArgumentException);
initMetadataForClass(ArithmeticException, 'ArithmeticException', ArithmeticException_init_$Create$, RuntimeException);
initMetadataForClass(ConcurrentModificationException, 'ConcurrentModificationException', ConcurrentModificationException_init_$Create$, RuntimeException);
initMetadataForClass(NoWhenBranchMatchedException, 'NoWhenBranchMatchedException', NoWhenBranchMatchedException_init_$Create$, RuntimeException);
initMetadataForClass(NullPointerException, 'NullPointerException', NullPointerException_init_$Create$, RuntimeException);
initMetadataForClass(ClassCastException, 'ClassCastException', ClassCastException_init_$Create$, RuntimeException);
initMetadataForClass(KClassImpl, 'KClassImpl');
initMetadataForClass(PrimitiveKClassImpl, 'PrimitiveKClassImpl', VOID, KClassImpl);
initMetadataForObject(NothingKClassImpl, 'NothingKClassImpl', VOID, KClassImpl);
initMetadataForInterface(KProperty1, 'KProperty1');
initMetadataForClass(StringBuilder, 'StringBuilder', StringBuilder_init_$Create$_0, VOID, [CharSequence]);
initMetadataForClass(sam$kotlin_Comparator$0, 'sam$kotlin_Comparator$0', VOID, VOID, [Comparator, FunctionAdapter]);
initMetadataForCompanion(Companion_3);
initMetadataForCompanion(Companion_4);
initMetadataForCompanion(Companion_5);
initMetadataForObject(EmptyList, 'EmptyList', VOID, VOID, [KtList, RandomAccess]);
initMetadataForObject(EmptyIterator, 'EmptyIterator');
initMetadataForClass(IndexedValue, 'IndexedValue');
initMetadataForClass(IndexingIterable, 'IndexingIterable');
initMetadataForClass(IndexingIterator, 'IndexingIterator');
initMetadataForInterface(MapWithDefault, 'MapWithDefault', VOID, VOID, [KtMap]);
initMetadataForObject(EmptyMap, 'EmptyMap', VOID, VOID, [KtMap]);
initMetadataForClass(IntIterator, 'IntIterator');
initMetadataForObject(EmptySet, 'EmptySet', VOID, VOID, [KtSet]);
initMetadataForClass(Random, 'Random');
initMetadataForObject(Default, 'Default', VOID, Random);
initMetadataForCompanion(Companion_6);
initMetadataForClass(XorWowRandom, 'XorWowRandom', VOID, Random);
initMetadataForCompanion(Companion_7);
initMetadataForClass(IntProgression, 'IntProgression');
initMetadataForClass(IntRange, 'IntRange', VOID, IntProgression);
initMetadataForClass(IntProgressionIterator, 'IntProgressionIterator', VOID, IntIterator);
initMetadataForCompanion(Companion_8);
initMetadataForClass(DelimitedRangesSequence$iterator$1);
initMetadataForClass(DelimitedRangesSequence, 'DelimitedRangesSequence');
initMetadataForClass(UnsafeLazyImpl, 'UnsafeLazyImpl');
initMetadataForObject(UNINITIALIZED_VALUE, 'UNINITIALIZED_VALUE');
initMetadataForClass(Pair, 'Pair');
initMetadataForClass(Triple, 'Triple');
initMetadataForClass(WeaponKind, 'WeaponKind', VOID, Enum);
initMetadataForClass(Effect, 'Effect', VOID, Enum);
initMetadataForClass(Part, 'Part');
initMetadataForClass(Weapon, 'Weapon');
initMetadataForClass(Power, 'Power');
initMetadataForClass(Upgrade, 'Upgrade');
initMetadataForClass(Cosmetic, 'Cosmetic');
initMetadataForClass(Brain, 'Brain', VOID, Enum);
initMetadataForClass(EnemyKind, 'EnemyKind');
initMetadataForClass(Achievement, 'Achievement');
initMetadataForObject(Catalog, 'Catalog');
initMetadataForClass(District, 'District');
initMetadataForClass(Building, 'Building');
initMetadataForClass(Thing, 'Thing');
initMetadataForClass(Chest, 'Chest');
initMetadataForClass(Base, 'Base');
initMetadataForClass(Field, 'Field');
initMetadataForClass(Move, 'Move', VOID, Enum);
initMetadataForClass(Waypoint, 'Waypoint');
initMetadataForClass(CityMap, 'CityMap', CityMap);
initMetadataForClass(JsonWriter, 'JsonWriter', JsonWriter);
initMetadataForClass(Goal, 'Goal');
initMetadataForClass(Mission, 'Mission');
initMetadataForClass(Done, 'Done');
initMetadataForObject(Missions, 'Missions');
initMetadataForObject(City, 'City');
initMetadataForCompanion(Companion_9);
initMetadataForClass(Profile, 'Profile');
initMetadataForClass(Result, 'Result');
initMetadataForObject(Rules, 'Rules');
initMetadataForClass(Player, 'Player');
initMetadataForClass(Enemy, 'Enemy');
initMetadataForClass(Shot, 'Shot');
initMetadataForClass(Pickup, 'Pickup');
initMetadataForClass(Survivor, 'Survivor');
initMetadataForClass(Decoy, 'Decoy');
initMetadataForClass(Zone, 'Zone');
initMetadataForObject(Balance, 'Balance');
initMetadataForClass(Horde, 'Horde');
initMetadataForClass(Ev, 'Ev');
initMetadataForClass(World, 'World');
initMetadataForClass(LocalWorld, 'LocalWorld');
//endregion
function CharSequence() {
}
function Number_0() {
}
function indexOf(_this__u8e3s4, element) {
  if (element == null) {
    var inductionVariable = 0;
    var last = _this__u8e3s4.length - 1 | 0;
    if (inductionVariable <= last)
      do {
        var index = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        if (_this__u8e3s4[index] == null) {
          return index;
        }
      }
       while (inductionVariable <= last);
  } else {
    var inductionVariable_0 = 0;
    var last_0 = _this__u8e3s4.length - 1 | 0;
    if (inductionVariable_0 <= last_0)
      do {
        var index_0 = inductionVariable_0;
        inductionVariable_0 = inductionVariable_0 + 1 | 0;
        if (equals(element, _this__u8e3s4[index_0])) {
          return index_0;
        }
      }
       while (inductionVariable_0 <= last_0);
  }
  return -1;
}
function single(_this__u8e3s4) {
  var tmp;
  switch (_this__u8e3s4.length) {
    case 0:
      throw NoSuchElementException_init_$Create$_0('Array is empty.');
    case 1:
      tmp = _this__u8e3s4[0];
      break;
    default:
      throw IllegalArgumentException_init_$Create$_0('Array has more than one element.');
  }
  return tmp;
}
function joinToString(_this__u8e3s4, separator, prefix, postfix, limit, truncated, transform) {
  separator = separator === VOID ? ', ' : separator;
  prefix = prefix === VOID ? '' : prefix;
  postfix = postfix === VOID ? '' : postfix;
  limit = limit === VOID ? -1 : limit;
  truncated = truncated === VOID ? '...' : truncated;
  transform = transform === VOID ? null : transform;
  return joinTo(_this__u8e3s4, StringBuilder_init_$Create$_0(), separator, prefix, postfix, limit, truncated, transform).toString();
}
function joinTo(_this__u8e3s4, buffer, separator, prefix, postfix, limit, truncated, transform) {
  separator = separator === VOID ? ', ' : separator;
  prefix = prefix === VOID ? '' : prefix;
  postfix = postfix === VOID ? '' : postfix;
  limit = limit === VOID ? -1 : limit;
  truncated = truncated === VOID ? '...' : truncated;
  transform = transform === VOID ? null : transform;
  buffer.append_jgojdo_k$(prefix);
  var count = 0;
  var inductionVariable = 0;
  var last = _this__u8e3s4.length;
  $l$loop: while (inductionVariable < last) {
    var element = _this__u8e3s4[inductionVariable];
    inductionVariable = inductionVariable + 1 | 0;
    count = count + 1 | 0;
    if (count > 1) {
      buffer.append_jgojdo_k$(separator);
    }
    if (limit < 0 || count <= limit) {
      appendElement(buffer, element, transform);
    } else
      break $l$loop;
  }
  if (limit >= 0 && count > limit) {
    buffer.append_jgojdo_k$(truncated);
  }
  buffer.append_jgojdo_k$(postfix);
  return buffer;
}
function joinToString_0(_this__u8e3s4, separator, prefix, postfix, limit, truncated, transform) {
  separator = separator === VOID ? ', ' : separator;
  prefix = prefix === VOID ? '' : prefix;
  postfix = postfix === VOID ? '' : postfix;
  limit = limit === VOID ? -1 : limit;
  truncated = truncated === VOID ? '...' : truncated;
  transform = transform === VOID ? null : transform;
  return joinTo_0(_this__u8e3s4, StringBuilder_init_$Create$_0(), separator, prefix, postfix, limit, truncated, transform).toString();
}
function joinTo_0(_this__u8e3s4, buffer, separator, prefix, postfix, limit, truncated, transform) {
  separator = separator === VOID ? ', ' : separator;
  prefix = prefix === VOID ? '' : prefix;
  postfix = postfix === VOID ? '' : postfix;
  limit = limit === VOID ? -1 : limit;
  truncated = truncated === VOID ? '...' : truncated;
  transform = transform === VOID ? null : transform;
  buffer.append_jgojdo_k$(prefix);
  var count = 0;
  var _iterator__ex2g4s = _this__u8e3s4.iterator_jk1svi_k$();
  $l$loop: while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
    var element = _iterator__ex2g4s.next_20eer_k$();
    count = count + 1 | 0;
    if (count > 1) {
      buffer.append_jgojdo_k$(separator);
    }
    if (limit < 0 || count <= limit) {
      appendElement(buffer, element, transform);
    } else
      break $l$loop;
  }
  if (limit >= 0 && count > limit) {
    buffer.append_jgojdo_k$(truncated);
  }
  buffer.append_jgojdo_k$(postfix);
  return buffer;
}
function plus(_this__u8e3s4, elements) {
  if (isInterface(elements, Collection)) {
    var result = ArrayList_init_$Create$_0(_this__u8e3s4.get_size_woubt6_k$() + elements.get_size_woubt6_k$() | 0);
    result.addAll_h3ej1q_k$(_this__u8e3s4);
    result.addAll_h3ej1q_k$(elements);
    return result;
  } else {
    var result_0 = ArrayList_init_$Create$_1(_this__u8e3s4);
    addAll(result_0, elements);
    return result_0;
  }
}
function last(_this__u8e3s4) {
  if (_this__u8e3s4.isEmpty_y1axqb_k$())
    throw NoSuchElementException_init_$Create$_0('List is empty.');
  return _this__u8e3s4.get_c1px32_k$(get_lastIndex(_this__u8e3s4));
}
function distinct(_this__u8e3s4) {
  return toList(toMutableSet(_this__u8e3s4));
}
function withIndex(_this__u8e3s4) {
  return new IndexingIterable(withIndex$lambda(_this__u8e3s4));
}
function getOrNull(_this__u8e3s4, index) {
  return (0 <= index ? index < _this__u8e3s4.get_size_woubt6_k$() : false) ? _this__u8e3s4.get_c1px32_k$(index) : null;
}
function take(_this__u8e3s4, n) {
  // Inline function 'kotlin.require' call
  if (!(n >= 0)) {
    var message = 'Requested element count ' + n + ' is less than zero.';
    throw IllegalArgumentException_init_$Create$_0(toString_1(message));
  }
  if (n === 0)
    return emptyList();
  if (isInterface(_this__u8e3s4, Collection)) {
    if (n >= _this__u8e3s4.get_size_woubt6_k$())
      return toList(_this__u8e3s4);
    if (n === 1)
      return listOf(first(_this__u8e3s4));
  }
  var count = 0;
  var list = ArrayList_init_$Create$_0(n);
  var _iterator__ex2g4s = _this__u8e3s4.iterator_jk1svi_k$();
  $l$loop: while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
    var item = _iterator__ex2g4s.next_20eer_k$();
    list.add_utx5q5_k$(item);
    count = count + 1 | 0;
    if (count === n)
      break $l$loop;
  }
  return optimizeReadOnlyList(list);
}
function elementAt(_this__u8e3s4, index) {
  if (isInterface(_this__u8e3s4, KtList))
    return _this__u8e3s4.get_c1px32_k$(index);
  return elementAtOrElse(_this__u8e3s4, index, elementAt$lambda(index));
}
function toList(_this__u8e3s4) {
  if (isInterface(_this__u8e3s4, Collection)) {
    var tmp;
    switch (_this__u8e3s4.get_size_woubt6_k$()) {
      case 0:
        tmp = emptyList();
        break;
      case 1:
        var tmp_0;
        if (isInterface(_this__u8e3s4, KtList)) {
          tmp_0 = _this__u8e3s4.get_c1px32_k$(0);
        } else {
          tmp_0 = _this__u8e3s4.iterator_jk1svi_k$().next_20eer_k$();
        }

        tmp = listOf(tmp_0);
        break;
      default:
        tmp = toMutableList(_this__u8e3s4);
        break;
    }
    return tmp;
  }
  return optimizeReadOnlyList(toMutableList_0(_this__u8e3s4));
}
function toMutableSet(_this__u8e3s4) {
  var tmp;
  if (isInterface(_this__u8e3s4, Collection)) {
    tmp = LinkedHashSet_init_$Create$_0(_this__u8e3s4);
  } else {
    tmp = toCollection(_this__u8e3s4, LinkedHashSet_init_$Create$());
  }
  return tmp;
}
function first(_this__u8e3s4) {
  if (isInterface(_this__u8e3s4, KtList))
    return first_0(_this__u8e3s4);
  else {
    var iterator = _this__u8e3s4.iterator_jk1svi_k$();
    if (!iterator.hasNext_bitz1p_k$())
      throw NoSuchElementException_init_$Create$_0('Collection is empty.');
    return iterator.next_20eer_k$();
  }
}
function elementAtOrElse(_this__u8e3s4, index, defaultValue) {
  if (isInterface(_this__u8e3s4, KtList)) {
    // Inline function 'kotlin.collections.getOrElse' call
    return (0 <= index ? index < _this__u8e3s4.get_size_woubt6_k$() : false) ? _this__u8e3s4.get_c1px32_k$(index) : defaultValue(index);
  }
  if (index < 0)
    return defaultValue(index);
  var iterator = _this__u8e3s4.iterator_jk1svi_k$();
  var count = 0;
  while (iterator.hasNext_bitz1p_k$()) {
    var element = iterator.next_20eer_k$();
    var _unary__edvuaz = count;
    count = _unary__edvuaz + 1 | 0;
    if (index === _unary__edvuaz)
      return element;
  }
  return defaultValue(index);
}
function toMutableList(_this__u8e3s4) {
  return ArrayList_init_$Create$_1(_this__u8e3s4);
}
function toMutableList_0(_this__u8e3s4) {
  if (isInterface(_this__u8e3s4, Collection))
    return toMutableList(_this__u8e3s4);
  return toCollection(_this__u8e3s4, ArrayList_init_$Create$());
}
function toCollection(_this__u8e3s4, destination) {
  var _iterator__ex2g4s = _this__u8e3s4.iterator_jk1svi_k$();
  while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
    var item = _iterator__ex2g4s.next_20eer_k$();
    destination.add_utx5q5_k$(item);
  }
  return destination;
}
function first_0(_this__u8e3s4) {
  if (_this__u8e3s4.isEmpty_y1axqb_k$())
    throw NoSuchElementException_init_$Create$_0('List is empty.');
  return _this__u8e3s4.get_c1px32_k$(0);
}
function withIndex$lambda($this_withIndex) {
  return function () {
    return $this_withIndex.iterator_jk1svi_k$();
  };
}
function elementAt$lambda($index) {
  return function (it) {
    throw IndexOutOfBoundsException_init_$Create$_0("Collection doesn't contain element at index " + $index + '.');
  };
}
function until(_this__u8e3s4, to) {
  if (to <= -2147483648)
    return Companion_getInstance_7().EMPTY_1;
  return numberRangeToNumber(_this__u8e3s4, to - 1 | 0);
}
function coerceAtMost(_this__u8e3s4, maximumValue) {
  return compare(_this__u8e3s4, maximumValue) > 0 ? maximumValue : _this__u8e3s4;
}
function coerceIn(_this__u8e3s4, minimumValue, maximumValue) {
  if (minimumValue > maximumValue)
    throw IllegalArgumentException_init_$Create$_0('Cannot coerce value to an empty range: maximum ' + maximumValue + ' is less than minimum ' + minimumValue + '.');
  if (_this__u8e3s4 < minimumValue)
    return minimumValue;
  if (_this__u8e3s4 > maximumValue)
    return maximumValue;
  return _this__u8e3s4;
}
function step(_this__u8e3s4, step) {
  checkStepIsPositive(step > 0, step);
  return Companion_instance_8.fromClosedRange_y6bqsv_k$(_this__u8e3s4.first_1, _this__u8e3s4.last_1, _this__u8e3s4.step_1 > 0 ? step : -step | 0);
}
function coerceAtLeast(_this__u8e3s4, minimumValue) {
  return _this__u8e3s4 < minimumValue ? minimumValue : _this__u8e3s4;
}
function coerceIn_0(_this__u8e3s4, minimumValue, maximumValue) {
  if (compare(minimumValue, maximumValue) > 0)
    throw IllegalArgumentException_init_$Create$_0('Cannot coerce value to an empty range: maximum ' + maximumValue.toString() + ' is less than minimum ' + minimumValue.toString() + '.');
  if (compare(_this__u8e3s4, minimumValue) < 0)
    return minimumValue;
  if (compare(_this__u8e3s4, maximumValue) > 0)
    return maximumValue;
  return _this__u8e3s4;
}
function coerceAtMost_0(_this__u8e3s4, maximumValue) {
  return _this__u8e3s4 > maximumValue ? maximumValue : _this__u8e3s4;
}
function coerceIn_1(_this__u8e3s4, minimumValue, maximumValue) {
  if (minimumValue > maximumValue)
    throw IllegalArgumentException_init_$Create$_0('Cannot coerce value to an empty range: maximum ' + maximumValue + ' is less than minimum ' + minimumValue + '.');
  if (_this__u8e3s4 < minimumValue)
    return minimumValue;
  if (_this__u8e3s4 > maximumValue)
    return maximumValue;
  return _this__u8e3s4;
}
function coerceAtLeast_0(_this__u8e3s4, minimumValue) {
  return compare(_this__u8e3s4, minimumValue) < 0 ? minimumValue : _this__u8e3s4;
}
function downTo(_this__u8e3s4, to) {
  return Companion_instance_8.fromClosedRange_y6bqsv_k$(_this__u8e3s4, to, -1);
}
function asIterable(_this__u8e3s4) {
  // Inline function 'kotlin.collections.Iterable' call
  return new asIterable$$inlined$Iterable$1(_this__u8e3s4);
}
function asIterable$$inlined$Iterable$1($this_asIterable) {
  this.$this_asIterable_1 = $this_asIterable;
}
protoOf(asIterable$$inlined$Iterable$1).iterator_jk1svi_k$ = function () {
  return this.$this_asIterable_1.iterator_jk1svi_k$();
};
function _Char___init__impl__6a9atx(value) {
  return value;
}
function _get_value__a43j40($this) {
  return $this;
}
function Char__compareTo_impl_ypi4mb($this, other) {
  return _get_value__a43j40($this) - _get_value__a43j40(other) | 0;
}
function Char__minus_impl_a2frrh($this, other) {
  return _get_value__a43j40($this) - _get_value__a43j40(other) | 0;
}
function Char__toInt_impl_vasixd($this) {
  return _get_value__a43j40($this);
}
function toString($this) {
  // Inline function 'kotlin.js.unsafeCast' call
  return String.fromCharCode(_get_value__a43j40($this));
}
function Char() {
}
function KtList() {
}
function Collection() {
}
function Entry() {
}
function KtMap() {
}
function KtSet() {
}
function MutableIterable() {
}
function Companion() {
}
var Companion_instance;
function Companion_getInstance() {
  return Companion_instance;
}
function Enum(name, ordinal) {
  this.name_1 = name;
  this.ordinal_1 = ordinal;
}
protoOf(Enum).compareTo_30rs7w_k$ = function (other) {
  return compareTo(this.ordinal_1, other.ordinal_1);
};
protoOf(Enum).compareTo_hpufkf_k$ = function (other) {
  return this.compareTo_30rs7w_k$(other instanceof Enum ? other : THROW_CCE());
};
protoOf(Enum).equals = function (other) {
  return this === other;
};
protoOf(Enum).hashCode = function () {
  return identityHashCode(this);
};
protoOf(Enum).toString = function () {
  return this.name_1;
};
function toString_0(_this__u8e3s4) {
  var tmp1_elvis_lhs = _this__u8e3s4 == null ? null : toString_1(_this__u8e3s4);
  return tmp1_elvis_lhs == null ? 'null' : tmp1_elvis_lhs;
}
function Companion_0() {
  Companion_instance_0 = this;
  this.MIN_VALUE_1 = new Long(0, -2147483648);
  this.MAX_VALUE_1 = new Long(-1, 2147483647);
  this.SIZE_BYTES_1 = 8;
  this.SIZE_BITS_1 = 64;
}
var Companion_instance_0;
function Companion_getInstance_0() {
  if (Companion_instance_0 == null)
    new Companion_0();
  return Companion_instance_0;
}
function Long(low, high) {
  Companion_getInstance_0();
  Number_0.call(this);
  this.low_1 = low;
  this.high_1 = high;
}
protoOf(Long).compareTo_kvbqny_k$ = function (other) {
  return compare(this, other);
};
protoOf(Long).compareTo_hpufkf_k$ = function (other) {
  return this.compareTo_kvbqny_k$(other instanceof Long ? other : THROW_CCE());
};
protoOf(Long).toString = function () {
  return toStringImpl(this, 10);
};
protoOf(Long).equals = function (other) {
  var tmp;
  if (other instanceof Long) {
    tmp = equalsLong(this, other);
  } else {
    tmp = false;
  }
  return tmp;
};
protoOf(Long).hashCode = function () {
  return hashCode(this);
};
protoOf(Long).valueOf = function () {
  return toNumber(this);
};
function abs(_this__u8e3s4) {
  var tmp;
  // Inline function 'kotlin.js.internal.isNegative' call
  if (_this__u8e3s4 < 0) {
    // Inline function 'kotlin.js.internal.unaryMinus' call
    // Inline function 'kotlin.js.unsafeCast' call
    // Inline function 'kotlin.js.asDynamic' call
    tmp = -_this__u8e3s4;
  } else {
    tmp = _this__u8e3s4;
  }
  return tmp;
}
function FunctionAdapter() {
}
function booleanArray(size) {
  var tmp0 = 'BooleanArray';
  // Inline function 'withType' call
  var array = fillArrayVal(Array(size), false);
  array.$type$ = tmp0;
  // Inline function 'kotlin.js.unsafeCast' call
  return array;
}
function fillArrayVal(array, initValue) {
  var inductionVariable = 0;
  var last = array.length - 1 | 0;
  if (inductionVariable <= last)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      array[i] = initValue;
    }
     while (!(i === last));
  return array;
}
function charArrayOf(arr) {
  var tmp0 = 'CharArray';
  // Inline function 'withType' call
  var array = new Uint16Array(arr);
  array.$type$ = tmp0;
  // Inline function 'kotlin.js.unsafeCast' call
  return array;
}
function get_buf() {
  _init_properties_bitUtils_kt__nfcg4k();
  return buf;
}
var buf;
function get_bufFloat64() {
  _init_properties_bitUtils_kt__nfcg4k();
  return bufFloat64;
}
var bufFloat64;
var bufFloat32;
function get_bufInt32() {
  _init_properties_bitUtils_kt__nfcg4k();
  return bufInt32;
}
var bufInt32;
function get_lowIndex() {
  _init_properties_bitUtils_kt__nfcg4k();
  return lowIndex;
}
var lowIndex;
function get_highIndex() {
  _init_properties_bitUtils_kt__nfcg4k();
  return highIndex;
}
var highIndex;
function getNumberHashCode(obj) {
  _init_properties_bitUtils_kt__nfcg4k();
  // Inline function 'kotlin.js.jsBitwiseOr' call
  // Inline function 'kotlin.js.unsafeCast' call
  // Inline function 'kotlin.js.asDynamic' call
  if ((obj | 0) === obj) {
    return numberToInt(obj);
  }
  get_bufFloat64()[0] = obj;
  return imul_0(get_bufInt32()[get_highIndex()], 31) + get_bufInt32()[get_lowIndex()] | 0;
}
var properties_initialized_bitUtils_kt_i2bo3e;
function _init_properties_bitUtils_kt__nfcg4k() {
  if (!properties_initialized_bitUtils_kt_i2bo3e) {
    properties_initialized_bitUtils_kt_i2bo3e = true;
    buf = new ArrayBuffer(8);
    // Inline function 'kotlin.js.unsafeCast' call
    // Inline function 'kotlin.js.asDynamic' call
    bufFloat64 = new Float64Array(get_buf());
    // Inline function 'kotlin.js.unsafeCast' call
    // Inline function 'kotlin.js.asDynamic' call
    bufFloat32 = new Float32Array(get_buf());
    // Inline function 'kotlin.js.unsafeCast' call
    // Inline function 'kotlin.js.asDynamic' call
    bufInt32 = new Int32Array(get_buf());
    // Inline function 'kotlin.run' call
    get_bufFloat64()[0] = -1.0;
    lowIndex = !(get_bufInt32()[0] === 0) ? 1 : 0;
    highIndex = 1 - get_lowIndex() | 0;
  }
}
function get_ZERO() {
  _init_properties_boxedLong_kt__v24qrw();
  return ZERO;
}
var ZERO;
function get_ONE() {
  _init_properties_boxedLong_kt__v24qrw();
  return ONE;
}
var ONE;
function get_NEG_ONE() {
  _init_properties_boxedLong_kt__v24qrw();
  return NEG_ONE;
}
var NEG_ONE;
function get_MAX_VALUE() {
  _init_properties_boxedLong_kt__v24qrw();
  return MAX_VALUE;
}
var MAX_VALUE;
function get_MIN_VALUE() {
  _init_properties_boxedLong_kt__v24qrw();
  return MIN_VALUE;
}
var MIN_VALUE;
function get_TWO_PWR_24_() {
  _init_properties_boxedLong_kt__v24qrw();
  return TWO_PWR_24_;
}
var TWO_PWR_24_;
var longArrayClass;
function compare(_this__u8e3s4, other) {
  _init_properties_boxedLong_kt__v24qrw();
  if (equalsLong(_this__u8e3s4, other)) {
    return 0;
  }
  var thisNeg = isNegative(_this__u8e3s4);
  var otherNeg = isNegative(other);
  return thisNeg && !otherNeg ? -1 : !thisNeg && otherNeg ? 1 : isNegative(subtract(_this__u8e3s4, other)) ? -1 : 1;
}
function convertToInt(_this__u8e3s4) {
  _init_properties_boxedLong_kt__v24qrw();
  return _this__u8e3s4.low_1;
}
function toNumber(_this__u8e3s4) {
  _init_properties_boxedLong_kt__v24qrw();
  return _this__u8e3s4.high_1 * 4.294967296E9 + getLowBitsUnsigned(_this__u8e3s4);
}
function toStringImpl(_this__u8e3s4, radix) {
  _init_properties_boxedLong_kt__v24qrw();
  if (isZero(_this__u8e3s4)) {
    return '0';
  }
  if (isNegative(_this__u8e3s4)) {
    if (equalsLong(_this__u8e3s4, get_MIN_VALUE())) {
      var radixLong = fromInt(radix);
      var div = divide(_this__u8e3s4, radixLong);
      var rem = convertToInt(subtract(multiply(div, radixLong), _this__u8e3s4));
      var tmp = toStringImpl(div, radix);
      // Inline function 'kotlin.js.asDynamic' call
      // Inline function 'kotlin.js.unsafeCast' call
      return tmp + rem.toString(radix);
    } else {
      return '-' + toStringImpl(negate(_this__u8e3s4), radix);
    }
  }
  var digitsPerTime = radix === 2 ? 31 : radix <= 10 ? 9 : radix <= 21 ? 7 : radix <= 35 ? 6 : 5;
  var radixToPower = fromNumber(Math.pow(radix, digitsPerTime));
  var rem_0 = _this__u8e3s4;
  var result = '';
  while (true) {
    var remDiv = divide(rem_0, radixToPower);
    var intval = convertToInt(subtract(rem_0, multiply(remDiv, radixToPower)));
    // Inline function 'kotlin.js.asDynamic' call
    // Inline function 'kotlin.js.unsafeCast' call
    var digits = intval.toString(radix);
    rem_0 = remDiv;
    if (isZero(rem_0)) {
      return digits + result;
    } else {
      while (digits.length < digitsPerTime) {
        digits = '0' + digits;
      }
      result = digits + result;
    }
  }
}
function equalsLong(_this__u8e3s4, other) {
  _init_properties_boxedLong_kt__v24qrw();
  return _this__u8e3s4.high_1 === other.high_1 && _this__u8e3s4.low_1 === other.low_1;
}
function hashCode(l) {
  _init_properties_boxedLong_kt__v24qrw();
  return l.low_1 ^ l.high_1;
}
function fromInt(value) {
  _init_properties_boxedLong_kt__v24qrw();
  return new Long(value, value < 0 ? -1 : 0);
}
function isNegative(_this__u8e3s4) {
  _init_properties_boxedLong_kt__v24qrw();
  return _this__u8e3s4.high_1 < 0;
}
function subtract(_this__u8e3s4, other) {
  _init_properties_boxedLong_kt__v24qrw();
  return add(_this__u8e3s4, negate(other));
}
function getLowBitsUnsigned(_this__u8e3s4) {
  _init_properties_boxedLong_kt__v24qrw();
  return _this__u8e3s4.low_1 >= 0 ? _this__u8e3s4.low_1 : 4.294967296E9 + _this__u8e3s4.low_1;
}
function isZero(_this__u8e3s4) {
  _init_properties_boxedLong_kt__v24qrw();
  return _this__u8e3s4.high_1 === 0 && _this__u8e3s4.low_1 === 0;
}
function multiply(_this__u8e3s4, other) {
  _init_properties_boxedLong_kt__v24qrw();
  if (isZero(_this__u8e3s4)) {
    return get_ZERO();
  } else if (isZero(other)) {
    return get_ZERO();
  }
  if (equalsLong(_this__u8e3s4, get_MIN_VALUE())) {
    return isOdd(other) ? get_MIN_VALUE() : get_ZERO();
  } else if (equalsLong(other, get_MIN_VALUE())) {
    return isOdd(_this__u8e3s4) ? get_MIN_VALUE() : get_ZERO();
  }
  if (isNegative(_this__u8e3s4)) {
    var tmp;
    if (isNegative(other)) {
      tmp = multiply(negate(_this__u8e3s4), negate(other));
    } else {
      tmp = negate(multiply(negate(_this__u8e3s4), other));
    }
    return tmp;
  } else if (isNegative(other)) {
    return negate(multiply(_this__u8e3s4, negate(other)));
  }
  if (lessThan(_this__u8e3s4, get_TWO_PWR_24_()) && lessThan(other, get_TWO_PWR_24_())) {
    return fromNumber(toNumber(_this__u8e3s4) * toNumber(other));
  }
  var a48 = _this__u8e3s4.high_1 >>> 16 | 0;
  var a32 = _this__u8e3s4.high_1 & 65535;
  var a16 = _this__u8e3s4.low_1 >>> 16 | 0;
  var a00 = _this__u8e3s4.low_1 & 65535;
  var b48 = other.high_1 >>> 16 | 0;
  var b32 = other.high_1 & 65535;
  var b16 = other.low_1 >>> 16 | 0;
  var b00 = other.low_1 & 65535;
  var c48 = 0;
  var c32 = 0;
  var c16 = 0;
  var c00 = 0;
  c00 = c00 + imul_0(a00, b00) | 0;
  c16 = c16 + (c00 >>> 16 | 0) | 0;
  c00 = c00 & 65535;
  c16 = c16 + imul_0(a16, b00) | 0;
  c32 = c32 + (c16 >>> 16 | 0) | 0;
  c16 = c16 & 65535;
  c16 = c16 + imul_0(a00, b16) | 0;
  c32 = c32 + (c16 >>> 16 | 0) | 0;
  c16 = c16 & 65535;
  c32 = c32 + imul_0(a32, b00) | 0;
  c48 = c48 + (c32 >>> 16 | 0) | 0;
  c32 = c32 & 65535;
  c32 = c32 + imul_0(a16, b16) | 0;
  c48 = c48 + (c32 >>> 16 | 0) | 0;
  c32 = c32 & 65535;
  c32 = c32 + imul_0(a00, b32) | 0;
  c48 = c48 + (c32 >>> 16 | 0) | 0;
  c32 = c32 & 65535;
  c48 = c48 + (((imul_0(a48, b00) + imul_0(a32, b16) | 0) + imul_0(a16, b32) | 0) + imul_0(a00, b48) | 0) | 0;
  c48 = c48 & 65535;
  return new Long(c16 << 16 | c00, c48 << 16 | c32);
}
function negate(_this__u8e3s4) {
  _init_properties_boxedLong_kt__v24qrw();
  return add(invert(_this__u8e3s4), new Long(1, 0));
}
function fromNumber(value) {
  _init_properties_boxedLong_kt__v24qrw();
  if (isNaN_0(value)) {
    return get_ZERO();
  } else if (value <= -9.223372036854776E18) {
    return get_MIN_VALUE();
  } else if (value + 1 >= 9.223372036854776E18) {
    return get_MAX_VALUE();
  } else if (value < 0) {
    return negate(fromNumber(-value));
  } else {
    var twoPwr32 = 4.294967296E9;
    // Inline function 'kotlin.js.jsBitwiseOr' call
    var tmp = value % twoPwr32 | 0;
    // Inline function 'kotlin.js.jsBitwiseOr' call
    var tmp$ret$1 = value / twoPwr32 | 0;
    return new Long(tmp, tmp$ret$1);
  }
}
function add(_this__u8e3s4, other) {
  _init_properties_boxedLong_kt__v24qrw();
  var a48 = _this__u8e3s4.high_1 >>> 16 | 0;
  var a32 = _this__u8e3s4.high_1 & 65535;
  var a16 = _this__u8e3s4.low_1 >>> 16 | 0;
  var a00 = _this__u8e3s4.low_1 & 65535;
  var b48 = other.high_1 >>> 16 | 0;
  var b32 = other.high_1 & 65535;
  var b16 = other.low_1 >>> 16 | 0;
  var b00 = other.low_1 & 65535;
  var c48 = 0;
  var c32 = 0;
  var c16 = 0;
  var c00 = 0;
  c00 = c00 + (a00 + b00 | 0) | 0;
  c16 = c16 + (c00 >>> 16 | 0) | 0;
  c00 = c00 & 65535;
  c16 = c16 + (a16 + b16 | 0) | 0;
  c32 = c32 + (c16 >>> 16 | 0) | 0;
  c16 = c16 & 65535;
  c32 = c32 + (a32 + b32 | 0) | 0;
  c48 = c48 + (c32 >>> 16 | 0) | 0;
  c32 = c32 & 65535;
  c48 = c48 + (a48 + b48 | 0) | 0;
  c48 = c48 & 65535;
  return new Long(c16 << 16 | c00, c48 << 16 | c32);
}
function isOdd(_this__u8e3s4) {
  _init_properties_boxedLong_kt__v24qrw();
  return (_this__u8e3s4.low_1 & 1) === 1;
}
function lessThan(_this__u8e3s4, other) {
  _init_properties_boxedLong_kt__v24qrw();
  return compare(_this__u8e3s4, other) < 0;
}
function invert(_this__u8e3s4) {
  _init_properties_boxedLong_kt__v24qrw();
  return new Long(~_this__u8e3s4.low_1, ~_this__u8e3s4.high_1);
}
function divide(_this__u8e3s4, other) {
  _init_properties_boxedLong_kt__v24qrw();
  if (isZero(other)) {
    throw Exception_init_$Create$_0('division by zero');
  } else if (isZero(_this__u8e3s4)) {
    return get_ZERO();
  }
  if (equalsLong(_this__u8e3s4, get_MIN_VALUE())) {
    if (equalsLong(other, get_ONE()) || equalsLong(other, get_NEG_ONE())) {
      return get_MIN_VALUE();
    } else if (equalsLong(other, get_MIN_VALUE())) {
      return get_ONE();
    } else {
      var halfThis = shiftRight(_this__u8e3s4, 1);
      var approx = shiftLeft(divide(halfThis, other), 1);
      if (equalsLong(approx, get_ZERO())) {
        return isNegative(other) ? get_ONE() : get_NEG_ONE();
      } else {
        var rem = subtract(_this__u8e3s4, multiply(other, approx));
        return add(approx, divide(rem, other));
      }
    }
  } else if (equalsLong(other, get_MIN_VALUE())) {
    return get_ZERO();
  }
  if (isNegative(_this__u8e3s4)) {
    var tmp;
    if (isNegative(other)) {
      tmp = divide(negate(_this__u8e3s4), negate(other));
    } else {
      tmp = negate(divide(negate(_this__u8e3s4), other));
    }
    return tmp;
  } else if (isNegative(other)) {
    return negate(divide(_this__u8e3s4, negate(other)));
  }
  var res = get_ZERO();
  var rem_0 = _this__u8e3s4;
  while (greaterThanOrEqual(rem_0, other)) {
    var approxDouble = toNumber(rem_0) / toNumber(other);
    var approx2 = Math.max(1.0, Math.floor(approxDouble));
    var log2 = Math.ceil(Math.log(approx2) / Math.LN2);
    var delta = log2 <= 48 ? 1.0 : Math.pow(2.0, log2 - 48);
    var approxRes = fromNumber(approx2);
    var approxRem = multiply(approxRes, other);
    while (isNegative(approxRem) || greaterThan(approxRem, rem_0)) {
      approx2 = approx2 - delta;
      approxRes = fromNumber(approx2);
      approxRem = multiply(approxRes, other);
    }
    if (isZero(approxRes)) {
      approxRes = get_ONE();
    }
    res = add(res, approxRes);
    rem_0 = subtract(rem_0, approxRem);
  }
  return res;
}
function shiftRight(_this__u8e3s4, numBits) {
  _init_properties_boxedLong_kt__v24qrw();
  var numBits_0 = numBits & 63;
  if (numBits_0 === 0) {
    return _this__u8e3s4;
  } else {
    if (numBits_0 < 32) {
      return new Long(_this__u8e3s4.low_1 >>> numBits_0 | 0 | _this__u8e3s4.high_1 << (32 - numBits_0 | 0), _this__u8e3s4.high_1 >> numBits_0);
    } else {
      return new Long(_this__u8e3s4.high_1 >> (numBits_0 - 32 | 0), _this__u8e3s4.high_1 >= 0 ? 0 : -1);
    }
  }
}
function shiftLeft(_this__u8e3s4, numBits) {
  _init_properties_boxedLong_kt__v24qrw();
  var numBits_0 = numBits & 63;
  if (numBits_0 === 0) {
    return _this__u8e3s4;
  } else {
    if (numBits_0 < 32) {
      return new Long(_this__u8e3s4.low_1 << numBits_0, _this__u8e3s4.high_1 << numBits_0 | (_this__u8e3s4.low_1 >>> (32 - numBits_0 | 0) | 0));
    } else {
      return new Long(0, _this__u8e3s4.low_1 << (numBits_0 - 32 | 0));
    }
  }
}
function greaterThan(_this__u8e3s4, other) {
  _init_properties_boxedLong_kt__v24qrw();
  return compare(_this__u8e3s4, other) > 0;
}
function greaterThanOrEqual(_this__u8e3s4, other) {
  _init_properties_boxedLong_kt__v24qrw();
  return compare(_this__u8e3s4, other) >= 0;
}
function modulo(_this__u8e3s4, other) {
  _init_properties_boxedLong_kt__v24qrw();
  return subtract(_this__u8e3s4, multiply(divide(_this__u8e3s4, other), other));
}
function bitwiseAnd(_this__u8e3s4, other) {
  _init_properties_boxedLong_kt__v24qrw();
  return new Long(_this__u8e3s4.low_1 & other.low_1, _this__u8e3s4.high_1 & other.high_1);
}
function numberToLong(a) {
  _init_properties_boxedLong_kt__v24qrw();
  var tmp;
  if (a instanceof Long) {
    tmp = a;
  } else {
    tmp = fromNumber(a);
  }
  return tmp;
}
function isLongArray(a) {
  _init_properties_boxedLong_kt__v24qrw();
  return isJsArray(a) && a.$type$ === 'LongArray';
}
function longArrayClass$lambda(it) {
  _init_properties_boxedLong_kt__v24qrw();
  return !(it == null) ? isLongArray(it) : false;
}
var properties_initialized_boxedLong_kt_lfwt2;
function _init_properties_boxedLong_kt__v24qrw() {
  if (!properties_initialized_boxedLong_kt_lfwt2) {
    properties_initialized_boxedLong_kt_lfwt2 = true;
    ZERO = fromInt(0);
    ONE = fromInt(1);
    NEG_ONE = fromInt(-1);
    MAX_VALUE = new Long(-1, 2147483647);
    MIN_VALUE = new Long(0, -2147483648);
    TWO_PWR_24_ = fromInt(16777216);
    // Inline function 'kotlin.js.unsafeCast' call
    var tmp = Array;
    longArrayClass = new PrimitiveKClassImpl(tmp, 'LongArray', longArrayClass$lambda);
  }
}
function charSequenceGet(a, index) {
  var tmp;
  if (isString(a)) {
    tmp = charCodeAt(a, index);
  } else {
    tmp = a.get_kdzpvg_k$(index);
  }
  return tmp;
}
function isString(a) {
  return typeof a === 'string';
}
function charCodeAt(_this__u8e3s4, index) {
  // Inline function 'kotlin.js.asDynamic' call
  return _this__u8e3s4.charCodeAt(index);
}
function charSequenceLength(a) {
  var tmp;
  if (isString(a)) {
    // Inline function 'kotlin.js.asDynamic' call
    // Inline function 'kotlin.js.unsafeCast' call
    tmp = a.length;
  } else {
    tmp = a.get_length_g42xv3_k$();
  }
  return tmp;
}
function charSequenceSubSequence(a, startIndex, endIndex) {
  var tmp;
  if (isString(a)) {
    tmp = substring(a, startIndex, endIndex);
  } else {
    tmp = a.subSequence_hm5hnj_k$(startIndex, endIndex);
  }
  return tmp;
}
function arrayToString(array) {
  return joinToString(array, ', ', '[', ']', VOID, VOID, arrayToString$lambda);
}
function arrayToString$lambda(it) {
  return toString_1(it);
}
function compareTo(a, b) {
  var tmp;
  switch (typeof a) {
    case 'number':
      var tmp_0;
      if (typeof b === 'number') {
        tmp_0 = doubleCompareTo(a, b);
      } else {
        if (b instanceof Long) {
          tmp_0 = doubleCompareTo(a, toNumber(b));
        } else {
          tmp_0 = primitiveCompareTo(a, b);
        }
      }

      tmp = tmp_0;
      break;
    case 'string':
    case 'boolean':
    case 'bigint':
      tmp = primitiveCompareTo(a, b);
      break;
    default:
      tmp = compareToDoNotIntrinsicify(a, b);
      break;
  }
  return tmp;
}
function doubleCompareTo(a, b) {
  var tmp;
  if (a < b) {
    tmp = -1;
  } else if (a > b) {
    tmp = 1;
  } else if (a === b) {
    var tmp_0;
    if (a !== 0) {
      tmp_0 = 0;
    } else {
      // Inline function 'kotlin.js.asDynamic' call
      var ia = 1 / a;
      var tmp_1;
      // Inline function 'kotlin.js.asDynamic' call
      if (ia === 1 / b) {
        tmp_1 = 0;
      } else {
        if (ia < 0) {
          tmp_1 = -1;
        } else {
          tmp_1 = 1;
        }
      }
      tmp_0 = tmp_1;
    }
    tmp = tmp_0;
  } else if (a !== a) {
    tmp = b !== b ? 0 : 1;
  } else {
    tmp = -1;
  }
  return tmp;
}
function primitiveCompareTo(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}
function compareToDoNotIntrinsicify(a, b) {
  return a.compareTo_hpufkf_k$(b);
}
function identityHashCode(obj) {
  return getObjectHashCode(obj);
}
function getObjectHashCode(obj) {
  // Inline function 'kotlin.js.jsIn' call
  if (!('kotlinHashCodeValue$' in obj)) {
    var hash = calculateRandomHash();
    var descriptor = new Object();
    descriptor.value = hash;
    descriptor.enumerable = false;
    Object.defineProperty(obj, 'kotlinHashCodeValue$', descriptor);
  }
  // Inline function 'kotlin.js.unsafeCast' call
  return obj['kotlinHashCodeValue$'];
}
function calculateRandomHash() {
  // Inline function 'kotlin.js.jsBitwiseOr' call
  return Math.random() * 4.294967296E9 | 0;
}
function objectCreate(proto) {
  proto = proto === VOID ? null : proto;
  return Object.create(proto);
}
function defineProp(obj, name, getter, setter, enumerable) {
  return Object.defineProperty(obj, name, {configurable: true, get: getter, set: setter, enumerable: enumerable});
}
function toString_1(o) {
  var tmp;
  if (o == null) {
    tmp = 'null';
  } else if (isArrayish(o)) {
    tmp = '[...]';
  } else if (!(typeof o.toString === 'function')) {
    tmp = anyToString(o);
  } else {
    // Inline function 'kotlin.js.unsafeCast' call
    tmp = o.toString();
  }
  return tmp;
}
function anyToString(o) {
  return Object.prototype.toString.call(o);
}
function equals(obj1, obj2) {
  if (obj1 == null) {
    return obj2 == null;
  }
  if (obj2 == null) {
    return false;
  }
  if (typeof obj1 === 'object' && typeof obj1.equals === 'function') {
    return obj1.equals(obj2);
  }
  if (obj1 !== obj1) {
    return obj2 !== obj2;
  }
  if (typeof obj1 === 'number' && typeof obj2 === 'number') {
    var tmp;
    if (obj1 === obj2) {
      var tmp_0;
      if (obj1 !== 0) {
        tmp_0 = true;
      } else {
        // Inline function 'kotlin.js.asDynamic' call
        var tmp_1 = 1 / obj1;
        // Inline function 'kotlin.js.asDynamic' call
        tmp_0 = tmp_1 === 1 / obj2;
      }
      tmp = tmp_0;
    } else {
      tmp = false;
    }
    return tmp;
  }
  return obj1 === obj2;
}
function hashCode_0(obj) {
  if (obj == null)
    return 0;
  var typeOf = typeof obj;
  var tmp;
  switch (typeOf) {
    case 'object':
      tmp = 'function' === typeof obj.hashCode ? obj.hashCode() : getObjectHashCode(obj);
      break;
    case 'function':
      tmp = getObjectHashCode(obj);
      break;
    case 'number':
      tmp = getNumberHashCode(obj);
      break;
    case 'boolean':
      // Inline function 'kotlin.js.unsafeCast' call

      tmp = getBooleanHashCode(obj);
      break;
    case 'string':
      tmp = getStringHashCode(String(obj));
      break;
    case 'bigint':
      // Inline function 'kotlin.js.unsafeCast' call

      tmp = getBigIntHashCode(obj);
      break;
    case 'symbol':
      tmp = getSymbolHashCode(obj);
      break;
    default:
      tmp = function () {
        throw new Error('Unexpected typeof `' + typeOf + '`');
      }();
      break;
  }
  return tmp;
}
function getBooleanHashCode(value) {
  return value ? 1231 : 1237;
}
function getStringHashCode(str) {
  var hash = 0;
  var length = str.length;
  var inductionVariable = 0;
  var last = length - 1 | 0;
  if (inductionVariable <= last)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      // Inline function 'kotlin.js.asDynamic' call
      var code = str.charCodeAt(i);
      hash = imul_0(hash, 31) + code | 0;
    }
     while (!(i === last));
  return hash;
}
function getBigIntHashCode(value) {
  var shiftNumber = BigInt(32);
  var mask = BigInt(4.294967295E9);
  var bigNumber = abs(value);
  var hashCode = 0;
  var tmp;
  // Inline function 'kotlin.js.internal.isNegative' call
  if (value < 0) {
    tmp = -1;
  } else {
    tmp = 1;
  }
  var signum = tmp;
  $l$loop: while (true) {
    // Inline function 'kotlin.js.internal.isZero' call
    if (!!(bigNumber == 0)) {
      break $l$loop;
    }
    // Inline function 'kotlin.js.internal.and' call
    // Inline function 'kotlin.js.jsBitwiseAnd' call
    // Inline function 'kotlin.js.unsafeCast' call
    // Inline function 'kotlin.js.asDynamic' call
    // Inline function 'kotlin.js.internal.toNumber' call
    var self_0 = bigNumber & mask;
    // Inline function 'kotlin.js.unsafeCast' call
    // Inline function 'kotlin.js.unsafeCast' call
    // Inline function 'kotlin.js.asDynamic' call
    var chunk = Number(self_0);
    hashCode = imul_0(31, hashCode) + chunk | 0;
    // Inline function 'kotlin.js.internal.shr' call
    // Inline function 'kotlin.js.unsafeCast' call
    // Inline function 'kotlin.js.asDynamic' call
    bigNumber = bigNumber >> shiftNumber;
  }
  return imul_0(hashCode, signum);
}
function getSymbolHashCode(value) {
  var hashCodeMap = symbolIsSharable(value) ? getSymbolMap() : getSymbolWeakMap();
  var cachedHashCode = hashCodeMap.get(value);
  if (cachedHashCode !== VOID)
    return cachedHashCode;
  var hash = calculateRandomHash();
  hashCodeMap.set(value, hash);
  return hash;
}
function symbolIsSharable(symbol) {
  return Symbol.keyFor(symbol) != VOID;
}
function getSymbolMap() {
  if (symbolMap === VOID) {
    symbolMap = new Map();
  }
  return symbolMap;
}
function getSymbolWeakMap() {
  if (symbolWeakMap === VOID) {
    symbolWeakMap = new WeakMap();
  }
  return symbolWeakMap;
}
var symbolMap;
var symbolWeakMap;
function unboxIntrinsic(x) {
  // Inline function 'kotlin.error' call
  var message = 'Should be lowered';
  throw IllegalStateException_init_$Create$_0(toString_1(message));
}
function captureStack(instance, constructorFunction) {
  if (Error.captureStackTrace != null) {
    Error.captureStackTrace(instance, constructorFunction);
  } else {
    // Inline function 'kotlin.js.asDynamic' call
    instance.stack = (new Error()).stack;
  }
}
function protoOf(constructor) {
  return constructor.prototype;
}
function defineMessage(message, cause) {
  var tmp;
  if (isUndefined(message)) {
    var tmp_0;
    if (isUndefined(cause)) {
      tmp_0 = message;
    } else {
      var tmp1_elvis_lhs = cause == null ? null : cause.toString();
      tmp_0 = tmp1_elvis_lhs == null ? VOID : tmp1_elvis_lhs;
    }
    tmp = tmp_0;
  } else {
    tmp = message == null ? VOID : message;
  }
  return tmp;
}
function isUndefined(value) {
  return value === VOID;
}
function extendThrowable(this_, message, cause) {
  defineFieldOnInstance(this_, 'message', defineMessage(message, cause));
  defineFieldOnInstance(this_, 'cause', cause);
  defineFieldOnInstance(this_, 'name', Object.getPrototypeOf(this_).constructor.name);
}
function defineFieldOnInstance(this_, name, value) {
  Object.defineProperty(this_, name, {configurable: true, writable: true, value: value});
}
function noWhenBranchMatchedException() {
  throw NoWhenBranchMatchedException_init_$Create$();
}
function THROW_NPE() {
  throw NullPointerException_init_$Create$();
}
function THROW_CCE() {
  throw ClassCastException_init_$Create$();
}
function ensureNotNull(v) {
  var tmp;
  if (v == null) {
    THROW_NPE();
  } else {
    tmp = v;
  }
  return tmp;
}
function jsGenerateInterfaceSymbol() {
  return generateInterfaceSymbolById();
}
function createMetadata(kind, name, defaultConstructor, associatedObjectKey, associatedObjects, suspendArity) {
  var undef = VOID;
  return {kind: kind, simpleName: name, associatedObjectKey: associatedObjectKey, associatedObjects: associatedObjects, suspendArity: suspendArity, $kClass$: undef, defaultConstructor: defaultConstructor};
}
function initMetadataForClass(ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects) {
  var kind = 'class';
  initMetadataFor(kind, ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects);
}
function initMetadataFor(kind, ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects) {
  if (!(parent == null)) {
    ctor.prototype = Object.create(parent.prototype);
    ctor.prototype.constructor = ctor;
  }
  var metadata = createMetadata(kind, name, defaultConstructor, associatedObjectKey, associatedObjects, suspendArity);
  ctor.$metadata$ = metadata;
  var prototype = ctor.prototype;
  if (!(interfaces == null)) {
    var inductionVariable = 0;
    var last = interfaces.length;
    while (inductionVariable < last) {
      var i = interfaces[inductionVariable];
      inductionVariable = inductionVariable + 1 | 0;
      Object.assign(prototype, i.prototype);
      prototype[i.Symbol] = true;
    }
  }
  if (kind === 'interface') {
    ctor.Symbol = generateInterfaceSymbolById();
  }
}
function generateInterfaceSymbolById() {
  return '#__interface_' + generateInterfaceId();
}
function generateInterfaceId() {
  if (globalInterfaceId === VOID) {
    globalInterfaceId = 0;
  }
  // Inline function 'kotlin.js.unsafeCast' call
  globalInterfaceId = globalInterfaceId + 1 | 0;
  return globalInterfaceId;
}
var globalInterfaceId;
function initMetadataForObject(ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects) {
  var kind = 'object';
  initMetadataFor(kind, ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects);
}
function initMetadataForInterface(ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects) {
  var kind = 'interface';
  initMetadataFor(kind, ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects);
}
function initMetadataForLambda(ctor, parent, interfaces, suspendArity) {
  initMetadataForClass(ctor, 'Lambda', VOID, parent, interfaces, suspendArity, VOID, VOID);
}
function initMetadataForCoroutine(ctor, parent, interfaces, suspendArity) {
  initMetadataForClass(ctor, 'Coroutine', VOID, parent, interfaces, suspendArity, VOID, VOID);
}
function initMetadataForFunctionReference(ctor, parent, interfaces, suspendArity) {
  initMetadataForClass(ctor, 'FunctionReference', VOID, parent, interfaces, suspendArity, VOID, VOID);
}
function initMetadataForCompanion(ctor, parent, interfaces, suspendArity) {
  initMetadataForObject(ctor, 'Companion', VOID, parent, interfaces, suspendArity, VOID, VOID);
}
function toByte(a) {
  // Inline function 'kotlin.js.unsafeCast' call
  return a << 24 >> 24;
}
function numberToInt(a) {
  var tmp;
  if (a instanceof Long) {
    tmp = convertToInt(a);
  } else {
    tmp = doubleToInt(a);
  }
  return tmp;
}
function doubleToInt(a) {
  var tmp;
  if (a > 2147483647) {
    tmp = 2147483647;
  } else if (a < -2147483648) {
    tmp = -2147483648;
  } else {
    // Inline function 'kotlin.js.jsBitwiseOr' call
    tmp = a | 0;
  }
  return tmp;
}
function numberToDouble(a) {
  // Inline function 'kotlin.js.unsafeCast' call
  return Number(a);
}
function numberRangeToNumber(start, endInclusive) {
  return new IntRange(start, endInclusive);
}
function get_propertyRefClassMetadataCache() {
  _init_properties_reflectRuntime_kt__5r4uu3();
  return propertyRefClassMetadataCache;
}
var propertyRefClassMetadataCache;
function metadataObject() {
  _init_properties_reflectRuntime_kt__5r4uu3();
  return createMetadata('class', VOID, VOID, VOID, VOID, VOID);
}
function getPropertyCallableRef(name, paramCount, superType, getter, setter, linkageError) {
  _init_properties_reflectRuntime_kt__5r4uu3();
  getter.get = getter;
  getter.set = setter;
  getter.callableName = name;
  // Inline function 'kotlin.js.unsafeCast' call
  return getPropertyRefClass(getter, getKPropMetadata(paramCount, setter), superType);
}
function getPropertyRefClass(obj, metadata, superType) {
  _init_properties_reflectRuntime_kt__5r4uu3();
  obj.$metadata$ = metadata;
  obj.constructor = obj;
  var symbol = superType.Symbol;
  if (symbol != null) {
    // Inline function 'kotlin.js.asDynamic' call
    obj[symbol] = true;
  }
  Object.assign(obj, superType.prototype);
  return obj;
}
function getKPropMetadata(paramCount, setter) {
  _init_properties_reflectRuntime_kt__5r4uu3();
  return get_propertyRefClassMetadataCache()[paramCount][setter == null ? 0 : 1];
}
var properties_initialized_reflectRuntime_kt_inkhwd;
function _init_properties_reflectRuntime_kt__5r4uu3() {
  if (!properties_initialized_reflectRuntime_kt_inkhwd) {
    properties_initialized_reflectRuntime_kt_inkhwd = true;
    // Inline function 'kotlin.arrayOf' call
    // Inline function 'kotlin.js.unsafeCast' call
    // Inline function 'kotlin.js.asDynamic' call
    var tmp = [metadataObject(), metadataObject()];
    // Inline function 'kotlin.arrayOf' call
    // Inline function 'kotlin.js.unsafeCast' call
    // Inline function 'kotlin.js.asDynamic' call
    var tmp_0 = [metadataObject(), metadataObject()];
    // Inline function 'kotlin.arrayOf' call
    // Inline function 'kotlin.js.unsafeCast' call
    // Inline function 'kotlin.js.asDynamic' call
    // Inline function 'kotlin.arrayOf' call
    // Inline function 'kotlin.js.unsafeCast' call
    // Inline function 'kotlin.js.asDynamic' call
    propertyRefClassMetadataCache = [tmp, tmp_0, [metadataObject(), metadataObject()]];
  }
}
function isArrayish(o) {
  return isJsArray(o) || isView(o);
}
function isJsArray(obj) {
  // Inline function 'kotlin.js.unsafeCast' call
  return Array.isArray(obj);
}
function isInterface(obj, iface) {
  return obj[iface.Symbol] === true;
}
function isCharSequence(value) {
  return typeof value === 'string' || isInterface(value, CharSequence);
}
function get_VOID() {
  _init_properties_void_kt__3zg9as();
  return VOID;
}
var VOID;
var properties_initialized_void_kt_e4ret2;
function _init_properties_void_kt__3zg9as() {
  if (!properties_initialized_void_kt_e4ret2) {
    properties_initialized_void_kt_e4ret2 = true;
    VOID = void 0;
  }
}
function asList(_this__u8e3s4) {
  // Inline function 'kotlin.js.unsafeCast' call
  // Inline function 'kotlin.js.asDynamic' call
  return new ArrayList(_this__u8e3s4);
}
function copyOf(_this__u8e3s4, newSize) {
  // Inline function 'kotlin.require' call
  if (!(newSize >= 0)) {
    var message = 'Invalid new array size: ' + newSize + '.';
    throw IllegalArgumentException_init_$Create$_0(toString_1(message));
  }
  return fillFrom(_this__u8e3s4, new Int32Array(newSize));
}
function copyOf_0(_this__u8e3s4, newSize) {
  // Inline function 'kotlin.require' call
  if (!(newSize >= 0)) {
    var message = 'Invalid new array size: ' + newSize + '.';
    throw IllegalArgumentException_init_$Create$_0(toString_1(message));
  }
  return arrayCopyResize(_this__u8e3s4, newSize, null);
}
function reverse(_this__u8e3s4) {
  var midPoint = (_this__u8e3s4.get_size_woubt6_k$() / 2 | 0) - 1 | 0;
  if (midPoint < 0)
    return Unit_instance;
  var reverseIndex = get_lastIndex(_this__u8e3s4);
  var inductionVariable = 0;
  if (inductionVariable <= midPoint)
    do {
      var index = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var tmp = _this__u8e3s4.get_c1px32_k$(index);
      _this__u8e3s4.set_82063s_k$(index, _this__u8e3s4.get_c1px32_k$(reverseIndex));
      _this__u8e3s4.set_82063s_k$(reverseIndex, tmp);
      reverseIndex = reverseIndex - 1 | 0;
    }
     while (!(index === midPoint));
}
function digitToIntImpl(_this__u8e3s4) {
  // Inline function 'kotlin.code' call
  var ch = Char__toInt_impl_vasixd(_this__u8e3s4);
  var index = binarySearchRange(Digit_getInstance().rangeStart_1, ch);
  var diff = ch - Digit_getInstance().rangeStart_1[index] | 0;
  return diff < 10 ? diff : -1;
}
function binarySearchRange(array, needle) {
  var bottom = 0;
  var top = array.length - 1 | 0;
  var middle = -1;
  var value = 0;
  while (bottom <= top) {
    middle = (bottom + top | 0) / 2 | 0;
    value = array[middle];
    if (needle > value)
      bottom = middle + 1 | 0;
    else if (needle === value)
      return middle;
    else
      top = middle - 1 | 0;
  }
  return middle - (needle < value ? 1 : 0) | 0;
}
function Digit() {
  Digit_instance = this;
  var tmp = this;
  // Inline function 'kotlin.intArrayOf' call
  tmp.rangeStart_1 = new Int32Array([48, 1632, 1776, 1984, 2406, 2534, 2662, 2790, 2918, 3046, 3174, 3302, 3430, 3558, 3664, 3792, 3872, 4160, 4240, 6112, 6160, 6470, 6608, 6784, 6800, 6992, 7088, 7232, 7248, 42528, 43216, 43264, 43472, 43504, 43600, 44016, 65296]);
}
var Digit_instance;
function Digit_getInstance() {
  if (Digit_instance == null)
    new Digit();
  return Digit_instance;
}
function isWhitespaceImpl(_this__u8e3s4) {
  // Inline function 'kotlin.code' call
  var ch = Char__toInt_impl_vasixd(_this__u8e3s4);
  return (9 <= ch ? ch <= 13 : false) || (28 <= ch ? ch <= 32 : false) || ch === 160 || (ch > 4096 && (ch === 5760 || (8192 <= ch ? ch <= 8202 : false) || ch === 8232 || ch === 8233 || ch === 8239 || ch === 8287 || ch === 12288));
}
function Comparator() {
}
function isNaN_0(_this__u8e3s4) {
  return !(_this__u8e3s4 === _this__u8e3s4);
}
function isInfinite(_this__u8e3s4) {
  return _this__u8e3s4 === Infinity || _this__u8e3s4 === -Infinity;
}
function takeHighestOneBit(_this__u8e3s4) {
  var tmp;
  if (_this__u8e3s4 === 0) {
    tmp = 0;
  } else {
    // Inline function 'kotlin.countLeadingZeroBits' call
    tmp = 1 << (31 - clz32(_this__u8e3s4) | 0);
  }
  return tmp;
}
function Unit() {
}
protoOf(Unit).toString = function () {
  return 'kotlin.Unit';
};
var Unit_instance;
function Unit_getInstance() {
  return Unit_instance;
}
function collectionToArray(collection) {
  return collectionToArrayCommonImpl(collection);
}
function listOf(element) {
  // Inline function 'kotlin.arrayOf' call
  // Inline function 'kotlin.js.unsafeCast' call
  // Inline function 'kotlin.js.asDynamic' call
  var tmp$ret$0 = [element];
  return new ArrayList(tmp$ret$0);
}
function mapOf(pair) {
  return hashMapOf([pair]);
}
function mapCapacity(expectedSize) {
  return expectedSize;
}
function checkIndexOverflow(index) {
  if (index < 0) {
    throwIndexOverflow();
  }
  return index;
}
function checkCountOverflow(count) {
  if (count < 0) {
    throwCountOverflow();
  }
  return count;
}
function copyToArray(collection) {
  var tmp;
  // Inline function 'kotlin.js.asDynamic' call
  if (collection.toArray !== undefined) {
    // Inline function 'kotlin.js.asDynamic' call
    // Inline function 'kotlin.js.unsafeCast' call
    tmp = collection.toArray();
  } else {
    // Inline function 'kotlin.js.unsafeCast' call
    // Inline function 'kotlin.js.asDynamic' call
    tmp = collectionToArray(collection);
  }
  return tmp;
}
function AbstractMutableCollection() {
  AbstractCollection.call(this);
}
protoOf(AbstractMutableCollection).addAll_h3ej1q_k$ = function (elements) {
  this.checkIsMutable_jn1ih0_k$();
  var modified = false;
  var _iterator__ex2g4s = elements.iterator_jk1svi_k$();
  while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
    var element = _iterator__ex2g4s.next_20eer_k$();
    if (this.add_utx5q5_k$(element))
      modified = true;
  }
  return modified;
};
protoOf(AbstractMutableCollection).toJSON = function () {
  return this.toArray();
};
protoOf(AbstractMutableCollection).checkIsMutable_jn1ih0_k$ = function () {
};
function IteratorImpl($outer) {
  this.$this_1 = $outer;
  this.index_1 = 0;
  this.last_1 = -1;
}
protoOf(IteratorImpl).hasNext_bitz1p_k$ = function () {
  return this.index_1 < this.$this_1.get_size_woubt6_k$();
};
protoOf(IteratorImpl).next_20eer_k$ = function () {
  if (!this.hasNext_bitz1p_k$())
    throw NoSuchElementException_init_$Create$();
  var tmp = this;
  var _unary__edvuaz = this.index_1;
  this.index_1 = _unary__edvuaz + 1 | 0;
  tmp.last_1 = _unary__edvuaz;
  return this.$this_1.get_c1px32_k$(this.last_1);
};
protoOf(IteratorImpl).remove_ldkf9o_k$ = function () {
  // Inline function 'kotlin.check' call
  if (!!(this.last_1 === -1)) {
    var message = 'Call next() or previous() before removing element from the iterator.';
    throw IllegalStateException_init_$Create$_0(toString_1(message));
  }
  this.$this_1.removeAt_6niowx_k$(this.last_1);
  this.index_1 = this.last_1;
  this.last_1 = -1;
};
function AbstractMutableList() {
  AbstractMutableCollection.call(this);
  this.modCount_1 = 0;
}
protoOf(AbstractMutableList).add_utx5q5_k$ = function (element) {
  this.checkIsMutable_jn1ih0_k$();
  this.add_dl6gt3_k$(this.get_size_woubt6_k$(), element);
  return true;
};
protoOf(AbstractMutableList).iterator_jk1svi_k$ = function () {
  return new IteratorImpl(this);
};
protoOf(AbstractMutableList).contains_aljjnj_k$ = function (element) {
  return this.indexOf_si1fv9_k$(element) >= 0;
};
protoOf(AbstractMutableList).indexOf_si1fv9_k$ = function (element) {
  var tmp$ret$0;
  $l$block: {
    // Inline function 'kotlin.collections.indexOfFirst' call
    var index = 0;
    var _iterator__ex2g4s = this.iterator_jk1svi_k$();
    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
      var item = _iterator__ex2g4s.next_20eer_k$();
      if (equals(item, element)) {
        tmp$ret$0 = index;
        break $l$block;
      }
      index = index + 1 | 0;
    }
    tmp$ret$0 = -1;
  }
  return tmp$ret$0;
};
protoOf(AbstractMutableList).equals = function (other) {
  if (other === this)
    return true;
  if (!(!(other == null) ? isInterface(other, KtList) : false))
    return false;
  return Companion_instance_3.orderedEquals_jt170c_k$(this, other);
};
protoOf(AbstractMutableList).hashCode = function () {
  return Companion_instance_3.orderedHashCode_srkix_k$(this);
};
function AbstractMutableMap() {
  AbstractMap.call(this);
  this.keysView_1 = null;
  this.valuesView_1 = null;
}
protoOf(AbstractMutableMap).createValuesView_4isqvv_k$ = function () {
  return new HashMapValuesDefault(this);
};
protoOf(AbstractMutableMap).get_values_ksazhn_k$ = function () {
  var tmp0_elvis_lhs = this.valuesView_1;
  var tmp;
  if (tmp0_elvis_lhs == null) {
    // Inline function 'kotlin.also' call
    var this_0 = this.createValuesView_4isqvv_k$();
    this.valuesView_1 = this_0;
    tmp = this_0;
  } else {
    tmp = tmp0_elvis_lhs;
  }
  return tmp;
};
protoOf(AbstractMutableMap).checkIsMutable_jn1ih0_k$ = function () {
};
function AbstractMutableSet() {
  AbstractMutableCollection.call(this);
}
protoOf(AbstractMutableSet).equals = function (other) {
  if (other === this)
    return true;
  if (!(!(other == null) ? isInterface(other, KtSet) : false))
    return false;
  return Companion_instance_5.setEquals_mjzluv_k$(this, other);
};
protoOf(AbstractMutableSet).hashCode = function () {
  return Companion_instance_5.unorderedHashCode_8c2ypq_k$(this);
};
function arrayOfUninitializedElements(capacity) {
  // Inline function 'kotlin.require' call
  if (!(capacity >= 0)) {
    var message = 'capacity must be non-negative.';
    throw IllegalArgumentException_init_$Create$_0(toString_1(message));
  }
  // Inline function 'kotlin.arrayOfNulls' call
  // Inline function 'kotlin.js.unsafeCast' call
  // Inline function 'kotlin.js.asDynamic' call
  return Array(capacity);
}
function resetRange(_this__u8e3s4, fromIndex, toIndex) {
  // Inline function 'kotlin.js.nativeFill' call
  // Inline function 'kotlin.js.asDynamic' call
  _this__u8e3s4.fill(null, fromIndex, toIndex);
}
function copyOfUninitializedElements(_this__u8e3s4, newSize) {
  // Inline function 'kotlin.js.unsafeCast' call
  // Inline function 'kotlin.js.asDynamic' call
  return copyOf_0(_this__u8e3s4, newSize);
}
function resetAt(_this__u8e3s4, index) {
  // Inline function 'kotlin.js.unsafeCast' call
  // Inline function 'kotlin.js.asDynamic' call
  _this__u8e3s4[index] = null;
}
function Companion_1() {
  Companion_instance_1 = this;
  var tmp = this;
  // Inline function 'kotlin.also' call
  var this_0 = ArrayList_init_$Create$_0(0);
  this_0.isReadOnly_1 = true;
  tmp.Empty_1 = this_0;
}
var Companion_instance_1;
function Companion_getInstance_1() {
  if (Companion_instance_1 == null)
    new Companion_1();
  return Companion_instance_1;
}
function ArrayList_init_$Init$($this) {
  // Inline function 'kotlin.emptyArray' call
  var tmp$ret$0 = [];
  ArrayList.call($this, tmp$ret$0);
  return $this;
}
function ArrayList_init_$Create$() {
  return ArrayList_init_$Init$(objectCreate(protoOf(ArrayList)));
}
function ArrayList_init_$Init$_0(initialCapacity, $this) {
  // Inline function 'kotlin.emptyArray' call
  var tmp$ret$0 = [];
  ArrayList.call($this, tmp$ret$0);
  // Inline function 'kotlin.require' call
  if (!(initialCapacity >= 0)) {
    var message = 'Negative initial capacity: ' + initialCapacity;
    throw IllegalArgumentException_init_$Create$_0(toString_1(message));
  }
  return $this;
}
function ArrayList_init_$Create$_0(initialCapacity) {
  return ArrayList_init_$Init$_0(initialCapacity, objectCreate(protoOf(ArrayList)));
}
function ArrayList_init_$Init$_1(elements, $this) {
  // Inline function 'kotlin.collections.toTypedArray' call
  var tmp$ret$0 = copyToArray(elements);
  ArrayList.call($this, tmp$ret$0);
  return $this;
}
function ArrayList_init_$Create$_1(elements) {
  return ArrayList_init_$Init$_1(elements, objectCreate(protoOf(ArrayList)));
}
function increaseLength($this, amount) {
  var previous = $this.get_size_woubt6_k$();
  // Inline function 'kotlin.js.asDynamic' call
  $this.array_1.length = $this.get_size_woubt6_k$() + amount | 0;
  return previous;
}
function rangeCheck($this, index) {
  // Inline function 'kotlin.apply' call
  Companion_instance_3.checkElementIndex_s0yg86_k$(index, $this.get_size_woubt6_k$());
  return index;
}
function insertionRangeCheck($this, index) {
  // Inline function 'kotlin.apply' call
  Companion_instance_3.checkPositionIndex_w4k0on_k$(index, $this.get_size_woubt6_k$());
  return index;
}
function ArrayList(array) {
  Companion_getInstance_1();
  AbstractMutableList.call(this);
  this.array_1 = array;
  this.isReadOnly_1 = false;
}
protoOf(ArrayList).get_size_woubt6_k$ = function () {
  return this.array_1.length;
};
protoOf(ArrayList).get_c1px32_k$ = function (index) {
  return this.array_1[rangeCheck(this, index)];
};
protoOf(ArrayList).set_82063s_k$ = function (index, element) {
  this.checkIsMutable_jn1ih0_k$();
  rangeCheck(this, index);
  // Inline function 'kotlin.apply' call
  var this_0 = this.array_1[index];
  this.array_1[index] = element;
  return this_0;
};
protoOf(ArrayList).add_utx5q5_k$ = function (element) {
  this.checkIsMutable_jn1ih0_k$();
  // Inline function 'kotlin.js.asDynamic' call
  this.array_1.push(element);
  this.modCount_1 = this.modCount_1 + 1 | 0;
  return true;
};
protoOf(ArrayList).add_dl6gt3_k$ = function (index, element) {
  this.checkIsMutable_jn1ih0_k$();
  // Inline function 'kotlin.js.asDynamic' call
  this.array_1.splice(insertionRangeCheck(this, index), 0, element);
  this.modCount_1 = this.modCount_1 + 1 | 0;
};
protoOf(ArrayList).addAll_h3ej1q_k$ = function (elements) {
  this.checkIsMutable_jn1ih0_k$();
  if (elements.isEmpty_y1axqb_k$())
    return false;
  var offset = increaseLength(this, elements.get_size_woubt6_k$());
  // Inline function 'kotlin.collections.forEachIndexed' call
  var index = 0;
  var _iterator__ex2g4s = elements.iterator_jk1svi_k$();
  while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
    var item = _iterator__ex2g4s.next_20eer_k$();
    var _unary__edvuaz = index;
    index = _unary__edvuaz + 1 | 0;
    var index_0 = checkIndexOverflow(_unary__edvuaz);
    this.array_1[offset + index_0 | 0] = item;
  }
  this.modCount_1 = this.modCount_1 + 1 | 0;
  return true;
};
protoOf(ArrayList).removeAt_6niowx_k$ = function (index) {
  this.checkIsMutable_jn1ih0_k$();
  rangeCheck(this, index);
  this.modCount_1 = this.modCount_1 + 1 | 0;
  var tmp;
  if (index === get_lastIndex(this)) {
    // Inline function 'kotlin.js.asDynamic' call
    tmp = this.array_1.pop();
  } else {
    // Inline function 'kotlin.js.asDynamic' call
    tmp = this.array_1.splice(index, 1)[0];
  }
  return tmp;
};
protoOf(ArrayList).clear_j9egeb_k$ = function () {
  this.checkIsMutable_jn1ih0_k$();
  var tmp = this;
  // Inline function 'kotlin.emptyArray' call
  tmp.array_1 = [];
  this.modCount_1 = this.modCount_1 + 1 | 0;
};
protoOf(ArrayList).indexOf_si1fv9_k$ = function (element) {
  return indexOf(this.array_1, element);
};
protoOf(ArrayList).toString = function () {
  return arrayToString(this.array_1);
};
protoOf(ArrayList).toArray_jjyjqa_k$ = function () {
  return [].slice.call(this.array_1);
};
protoOf(ArrayList).toArray = function () {
  return this.toArray_jjyjqa_k$();
};
protoOf(ArrayList).checkIsMutable_jn1ih0_k$ = function () {
  if (this.isReadOnly_1)
    throw UnsupportedOperationException_init_$Create$();
};
function HashMap_init_$Init$(internalMap, $this) {
  AbstractMutableMap.call($this);
  HashMap.call($this);
  $this.internalMap_1 = internalMap;
  return $this;
}
function HashMap_init_$Init$_0($this) {
  HashMap_init_$Init$(InternalHashMap_init_$Create$(), $this);
  return $this;
}
function HashMap_init_$Create$() {
  return HashMap_init_$Init$_0(objectCreate(protoOf(HashMap)));
}
function HashMap_init_$Init$_1(initialCapacity, loadFactor, $this) {
  HashMap_init_$Init$(InternalHashMap_init_$Create$_1(initialCapacity, loadFactor), $this);
  return $this;
}
function HashMap_init_$Init$_2(initialCapacity, $this) {
  HashMap_init_$Init$_1(initialCapacity, 1.0, $this);
  return $this;
}
function HashMap_init_$Create$_0(initialCapacity) {
  return HashMap_init_$Init$_2(initialCapacity, objectCreate(protoOf(HashMap)));
}
protoOf(HashMap).containsKey_aw81wo_k$ = function (key) {
  return this.internalMap_1.contains_vbgn2f_k$(key);
};
protoOf(HashMap).containsValue_yf2ykl_k$ = function (value) {
  return this.internalMap_1.containsValue_yf2ykl_k$(value);
};
protoOf(HashMap).createValuesView_4isqvv_k$ = function () {
  return new HashMapValues(this.internalMap_1);
};
protoOf(HashMap).get_entries_p20ztl_k$ = function () {
  var tmp0_elvis_lhs = this.entriesView_1;
  var tmp;
  if (tmp0_elvis_lhs == null) {
    // Inline function 'kotlin.also' call
    var this_0 = new HashMapEntrySet(this.internalMap_1);
    this.entriesView_1 = this_0;
    tmp = this_0;
  } else {
    tmp = tmp0_elvis_lhs;
  }
  return tmp;
};
protoOf(HashMap).get_wei43m_k$ = function (key) {
  return this.internalMap_1.get_wei43m_k$(key);
};
protoOf(HashMap).put_4fpzoq_k$ = function (key, value) {
  return this.internalMap_1.put_4fpzoq_k$(key, value);
};
protoOf(HashMap).get_size_woubt6_k$ = function () {
  return this.internalMap_1.get_size_woubt6_k$();
};
function HashMap() {
  this.entriesView_1 = null;
}
function HashMapValues(backing) {
  AbstractMutableCollection.call(this);
  this.backing_1 = backing;
}
protoOf(HashMapValues).get_size_woubt6_k$ = function () {
  return this.backing_1.get_size_woubt6_k$();
};
protoOf(HashMapValues).isEmpty_y1axqb_k$ = function () {
  return this.backing_1.get_size_woubt6_k$() === 0;
};
protoOf(HashMapValues).contains_m22g8e_k$ = function (element) {
  return this.backing_1.containsValue_yf2ykl_k$(element);
};
protoOf(HashMapValues).contains_aljjnj_k$ = function (element) {
  if (!true)
    return false;
  return this.contains_m22g8e_k$(element);
};
protoOf(HashMapValues).add_sqnzo4_k$ = function (element) {
  throw UnsupportedOperationException_init_$Create$();
};
protoOf(HashMapValues).add_utx5q5_k$ = function (element) {
  return this.add_sqnzo4_k$(element);
};
protoOf(HashMapValues).addAll_h3ejgd_k$ = function (elements) {
  throw UnsupportedOperationException_init_$Create$();
};
protoOf(HashMapValues).addAll_h3ej1q_k$ = function (elements) {
  return this.addAll_h3ejgd_k$(elements);
};
protoOf(HashMapValues).iterator_jk1svi_k$ = function () {
  return this.backing_1.valuesIterator_3ptos0_k$();
};
protoOf(HashMapValues).checkIsMutable_jn1ih0_k$ = function () {
  return this.backing_1.checkIsMutable_h5js84_k$();
};
function HashMapEntrySet(backing) {
  HashMapEntrySetBase.call(this, backing);
}
protoOf(HashMapEntrySet).iterator_jk1svi_k$ = function () {
  return this.backing_1.entriesIterator_or017i_k$();
};
function HashMapEntrySetBase(backing) {
  AbstractMutableSet.call(this);
  this.backing_1 = backing;
}
protoOf(HashMapEntrySetBase).get_size_woubt6_k$ = function () {
  return this.backing_1.get_size_woubt6_k$();
};
protoOf(HashMapEntrySetBase).isEmpty_y1axqb_k$ = function () {
  return this.backing_1.get_size_woubt6_k$() === 0;
};
protoOf(HashMapEntrySetBase).contains_pftbw2_k$ = function (element) {
  return this.backing_1.containsEntry_jg6xfi_k$(element);
};
protoOf(HashMapEntrySetBase).contains_aljjnj_k$ = function (element) {
  if (!(!(element == null) ? isInterface(element, Entry) : false))
    return false;
  return this.contains_pftbw2_k$((!(element == null) ? isInterface(element, Entry) : false) ? element : THROW_CCE());
};
protoOf(HashMapEntrySetBase).add_k8z7xs_k$ = function (element) {
  throw UnsupportedOperationException_init_$Create$();
};
protoOf(HashMapEntrySetBase).add_utx5q5_k$ = function (element) {
  return this.add_k8z7xs_k$((!(element == null) ? isInterface(element, Entry) : false) ? element : THROW_CCE());
};
protoOf(HashMapEntrySetBase).addAll_h3ej1q_k$ = function (elements) {
  throw UnsupportedOperationException_init_$Create$();
};
protoOf(HashMapEntrySetBase).containsAll_bwkf3g_k$ = function (elements) {
  return this.backing_1.containsAllEntries_m9iqdx_k$(elements);
};
protoOf(HashMapEntrySetBase).checkIsMutable_jn1ih0_k$ = function () {
  return this.backing_1.checkIsMutable_h5js84_k$();
};
function HashMapValuesDefault$iterator$1($entryIterator) {
  this.$entryIterator_1 = $entryIterator;
}
protoOf(HashMapValuesDefault$iterator$1).hasNext_bitz1p_k$ = function () {
  return this.$entryIterator_1.hasNext_bitz1p_k$();
};
protoOf(HashMapValuesDefault$iterator$1).next_20eer_k$ = function () {
  return this.$entryIterator_1.next_20eer_k$().get_value_j01efc_k$();
};
protoOf(HashMapValuesDefault$iterator$1).remove_ldkf9o_k$ = function () {
  return this.$entryIterator_1.remove_ldkf9o_k$();
};
function HashMapValuesDefault(backingMap) {
  AbstractMutableCollection.call(this);
  this.backingMap_1 = backingMap;
}
protoOf(HashMapValuesDefault).add_sqnzo4_k$ = function (element) {
  throw UnsupportedOperationException_init_$Create$_0('Add is not supported on values');
};
protoOf(HashMapValuesDefault).add_utx5q5_k$ = function (element) {
  return this.add_sqnzo4_k$(element);
};
protoOf(HashMapValuesDefault).contains_m22g8e_k$ = function (element) {
  return this.backingMap_1.containsValue_yf2ykl_k$(element);
};
protoOf(HashMapValuesDefault).contains_aljjnj_k$ = function (element) {
  if (!true)
    return false;
  return this.contains_m22g8e_k$(element);
};
protoOf(HashMapValuesDefault).iterator_jk1svi_k$ = function () {
  var entryIterator = this.backingMap_1.get_entries_p20ztl_k$().iterator_jk1svi_k$();
  return new HashMapValuesDefault$iterator$1(entryIterator);
};
protoOf(HashMapValuesDefault).get_size_woubt6_k$ = function () {
  return this.backingMap_1.get_size_woubt6_k$();
};
protoOf(HashMapValuesDefault).checkIsMutable_jn1ih0_k$ = function () {
  return this.backingMap_1.checkIsMutable_jn1ih0_k$();
};
function HashSet_init_$Init$(map, $this) {
  AbstractMutableSet.call($this);
  HashSet.call($this);
  $this.internalMap_1 = map;
  return $this;
}
function HashSet_init_$Init$_0($this) {
  HashSet_init_$Init$(InternalHashMap_init_$Create$(), $this);
  return $this;
}
function HashSet_init_$Create$() {
  return HashSet_init_$Init$_0(objectCreate(protoOf(HashSet)));
}
function HashSet_init_$Init$_1(elements, $this) {
  HashSet_init_$Init$(InternalHashMap_init_$Create$_0(elements.get_size_woubt6_k$()), $this);
  var _iterator__ex2g4s = elements.iterator_jk1svi_k$();
  while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
    var element = _iterator__ex2g4s.next_20eer_k$();
    $this.internalMap_1.put_4fpzoq_k$(element, true);
  }
  return $this;
}
protoOf(HashSet).add_utx5q5_k$ = function (element) {
  return this.internalMap_1.put_4fpzoq_k$(element, true) == null;
};
protoOf(HashSet).clear_j9egeb_k$ = function () {
  this.internalMap_1.clear_j9egeb_k$();
};
protoOf(HashSet).contains_aljjnj_k$ = function (element) {
  return this.internalMap_1.contains_vbgn2f_k$(element);
};
protoOf(HashSet).isEmpty_y1axqb_k$ = function () {
  return this.internalMap_1.get_size_woubt6_k$() === 0;
};
protoOf(HashSet).iterator_jk1svi_k$ = function () {
  return this.internalMap_1.keysIterator_mjslfm_k$();
};
protoOf(HashSet).get_size_woubt6_k$ = function () {
  return this.internalMap_1.get_size_woubt6_k$();
};
function HashSet() {
}
function computeHashSize($this, capacity) {
  return takeHighestOneBit(imul_0(coerceAtLeast(capacity, 1), 3));
}
function computeShift($this, hashSize) {
  // Inline function 'kotlin.countLeadingZeroBits' call
  return clz32(hashSize) + 1 | 0;
}
function checkForComodification($this) {
  if (!($this.map_1.modCount_1 === $this.expectedModCount_1))
    throw ConcurrentModificationException_init_$Create$_0('The backing map has been modified after this entry was obtained.');
}
function InternalHashMap_init_$Init$($this) {
  InternalHashMap_init_$Init$_0(8, $this);
  return $this;
}
function InternalHashMap_init_$Create$() {
  return InternalHashMap_init_$Init$(objectCreate(protoOf(InternalHashMap)));
}
function InternalHashMap_init_$Init$_0(initialCapacity, $this) {
  InternalHashMap.call($this, arrayOfUninitializedElements(initialCapacity), null, new Int32Array(initialCapacity), new Int32Array(computeHashSize(Companion_instance_2, initialCapacity)), 2, 0);
  return $this;
}
function InternalHashMap_init_$Create$_0(initialCapacity) {
  return InternalHashMap_init_$Init$_0(initialCapacity, objectCreate(protoOf(InternalHashMap)));
}
function InternalHashMap_init_$Init$_1(initialCapacity, loadFactor, $this) {
  InternalHashMap_init_$Init$_0(initialCapacity, $this);
  // Inline function 'kotlin.require' call
  if (!(loadFactor > 0)) {
    var message = 'Non-positive load factor: ' + loadFactor;
    throw IllegalArgumentException_init_$Create$_0(toString_1(message));
  }
  return $this;
}
function InternalHashMap_init_$Create$_1(initialCapacity, loadFactor) {
  return InternalHashMap_init_$Init$_1(initialCapacity, loadFactor, objectCreate(protoOf(InternalHashMap)));
}
function _get_capacity__a9k9f3($this) {
  return $this.keysArray_1.length;
}
function _get_hashSize__tftcho($this) {
  return $this.hashArray_1.length;
}
function registerModification($this) {
  $this.modCount_1 = $this.modCount_1 + 1 | 0;
}
function ensureExtraCapacity($this, n) {
  if (shouldCompact($this, n)) {
    compact($this, true);
  } else {
    ensureCapacity($this, $this.length_1 + n | 0);
  }
}
function shouldCompact($this, extraCapacity) {
  var spareCapacity = _get_capacity__a9k9f3($this) - $this.length_1 | 0;
  var gaps = $this.length_1 - $this.get_size_woubt6_k$() | 0;
  return spareCapacity < extraCapacity && (gaps + spareCapacity | 0) >= extraCapacity && gaps >= (_get_capacity__a9k9f3($this) / 4 | 0);
}
function ensureCapacity($this, minCapacity) {
  if (minCapacity < 0)
    throw RuntimeException_init_$Create$_0('too many elements');
  if (minCapacity > _get_capacity__a9k9f3($this)) {
    var newSize = Companion_instance_3.newCapacity_k5ozfy_k$(_get_capacity__a9k9f3($this), minCapacity);
    $this.keysArray_1 = copyOfUninitializedElements($this.keysArray_1, newSize);
    var tmp = $this;
    var tmp0_safe_receiver = $this.valuesArray_1;
    tmp.valuesArray_1 = tmp0_safe_receiver == null ? null : copyOfUninitializedElements(tmp0_safe_receiver, newSize);
    $this.presenceArray_1 = copyOf($this.presenceArray_1, newSize);
    var newHashSize = computeHashSize(Companion_instance_2, newSize);
    if (newHashSize > _get_hashSize__tftcho($this)) {
      rehash($this, newHashSize);
    }
  }
}
function allocateValuesArray($this) {
  var curValuesArray = $this.valuesArray_1;
  if (!(curValuesArray == null))
    return curValuesArray;
  var newValuesArray = arrayOfUninitializedElements(_get_capacity__a9k9f3($this));
  $this.valuesArray_1 = newValuesArray;
  return newValuesArray;
}
function hash($this, key) {
  return key == null ? 0 : imul_0(hashCode_0(key), -1640531527) >>> $this.hashShift_1 | 0;
}
function compact($this, updateHashArray) {
  var i = 0;
  var j = 0;
  var valuesArray = $this.valuesArray_1;
  while (i < $this.length_1) {
    var hash = $this.presenceArray_1[i];
    if (hash >= 0) {
      $this.keysArray_1[j] = $this.keysArray_1[i];
      if (!(valuesArray == null)) {
        valuesArray[j] = valuesArray[i];
      }
      if (updateHashArray) {
        $this.presenceArray_1[j] = hash;
        $this.hashArray_1[hash] = j + 1 | 0;
      }
      j = j + 1 | 0;
    }
    i = i + 1 | 0;
  }
  resetRange($this.keysArray_1, j, $this.length_1);
  if (valuesArray == null)
    null;
  else {
    resetRange(valuesArray, j, $this.length_1);
  }
  $this.length_1 = j;
}
function rehash($this, newHashSize) {
  registerModification($this);
  if ($this.length_1 > $this._size_1) {
    compact($this, false);
  }
  $this.hashArray_1 = new Int32Array(newHashSize);
  $this.hashShift_1 = computeShift(Companion_instance_2, newHashSize);
  var i = 0;
  while (i < $this.length_1) {
    var _unary__edvuaz = i;
    i = _unary__edvuaz + 1 | 0;
    if (!putRehash($this, _unary__edvuaz)) {
      throw IllegalStateException_init_$Create$_0('This cannot happen with fixed magic multiplier and grow-only hash array. Have object hashCodes changed?');
    }
  }
}
function putRehash($this, i) {
  var hash_0 = hash($this, $this.keysArray_1[i]);
  var probesLeft = $this.maxProbeDistance_1;
  while (true) {
    var index = $this.hashArray_1[hash_0];
    if (index === 0) {
      $this.hashArray_1[hash_0] = i + 1 | 0;
      $this.presenceArray_1[i] = hash_0;
      return true;
    }
    probesLeft = probesLeft - 1 | 0;
    if (probesLeft < 0)
      return false;
    var _unary__edvuaz = hash_0;
    hash_0 = _unary__edvuaz - 1 | 0;
    if (_unary__edvuaz === 0)
      hash_0 = _get_hashSize__tftcho($this) - 1 | 0;
  }
}
function findKey($this, key) {
  var hash_0 = hash($this, key);
  var probesLeft = $this.maxProbeDistance_1;
  while (true) {
    var index = $this.hashArray_1[hash_0];
    if (index === 0)
      return -1;
    if (equals($this.keysArray_1[index - 1 | 0], key))
      return index - 1 | 0;
    probesLeft = probesLeft - 1 | 0;
    if (probesLeft < 0)
      return -1;
    var _unary__edvuaz = hash_0;
    hash_0 = _unary__edvuaz - 1 | 0;
    if (_unary__edvuaz === 0)
      hash_0 = _get_hashSize__tftcho($this) - 1 | 0;
  }
}
function findValue($this, value) {
  var i = $this.length_1;
  $l$loop: while (true) {
    i = i - 1 | 0;
    if (!(i >= 0)) {
      break $l$loop;
    }
    if ($this.presenceArray_1[i] >= 0 && equals(ensureNotNull($this.valuesArray_1)[i], value))
      return i;
  }
  return -1;
}
function addKey($this, key) {
  $this.checkIsMutable_h5js84_k$();
  retry: while (true) {
    var hash_0 = hash($this, key);
    var tentativeMaxProbeDistance = coerceAtMost_0(imul_0($this.maxProbeDistance_1, 2), _get_hashSize__tftcho($this) / 2 | 0);
    var probeDistance = 0;
    while (true) {
      var index = $this.hashArray_1[hash_0];
      if (index === 0) {
        if ($this.length_1 >= _get_capacity__a9k9f3($this)) {
          ensureExtraCapacity($this, 1);
          continue retry;
        }
        var _unary__edvuaz = $this.length_1;
        $this.length_1 = _unary__edvuaz + 1 | 0;
        var putIndex = _unary__edvuaz;
        $this.keysArray_1[putIndex] = key;
        $this.presenceArray_1[putIndex] = hash_0;
        $this.hashArray_1[hash_0] = putIndex + 1 | 0;
        $this._size_1 = $this._size_1 + 1 | 0;
        registerModification($this);
        if (probeDistance > $this.maxProbeDistance_1)
          $this.maxProbeDistance_1 = probeDistance;
        return putIndex;
      }
      if (equals($this.keysArray_1[index - 1 | 0], key)) {
        return -index | 0;
      }
      probeDistance = probeDistance + 1 | 0;
      if (probeDistance > tentativeMaxProbeDistance) {
        rehash($this, imul_0(_get_hashSize__tftcho($this), 2));
        continue retry;
      }
      var _unary__edvuaz_0 = hash_0;
      hash_0 = _unary__edvuaz_0 - 1 | 0;
      if (_unary__edvuaz_0 === 0)
        hash_0 = _get_hashSize__tftcho($this) - 1 | 0;
    }
  }
}
function removeEntryAt($this, index) {
  resetAt($this.keysArray_1, index);
  var tmp0_safe_receiver = $this.valuesArray_1;
  if (tmp0_safe_receiver == null)
    null;
  else {
    resetAt(tmp0_safe_receiver, index);
  }
  removeHashAt($this, $this.presenceArray_1[index]);
  $this.presenceArray_1[index] = -1;
  $this._size_1 = $this._size_1 - 1 | 0;
  registerModification($this);
}
function removeHashAt($this, removedHash) {
  var hash_0 = removedHash;
  var hole = removedHash;
  var probeDistance = 0;
  while (true) {
    var _unary__edvuaz = hash_0;
    hash_0 = _unary__edvuaz - 1 | 0;
    if (_unary__edvuaz === 0)
      hash_0 = _get_hashSize__tftcho($this) - 1 | 0;
    var index = $this.hashArray_1[hash_0];
    probeDistance = probeDistance + 1 | 0;
    if (probeDistance > $this.maxProbeDistance_1) {
      $this.hashArray_1[hole] = 0;
      return Unit_instance;
    }
    if (index === 0) {
      $this.hashArray_1[hole] = 0;
      return Unit_instance;
    }
    var otherHash = hash($this, $this.keysArray_1[index - 1 | 0]);
    if (((otherHash - hash_0 | 0) & (_get_hashSize__tftcho($this) - 1 | 0)) >= probeDistance) {
      $this.hashArray_1[hole] = index;
      $this.presenceArray_1[index - 1 | 0] = hole;
      hole = hash_0;
      probeDistance = 0;
    }
  }
}
function contentEquals($this, other) {
  return $this._size_1 === other.get_size_woubt6_k$() && $this.containsAllEntries_m9iqdx_k$(other.get_entries_p20ztl_k$());
}
function Companion_2() {
  this.MAGIC_1 = -1640531527;
  this.INITIAL_CAPACITY_1 = 8;
  this.INITIAL_MAX_PROBE_DISTANCE_1 = 2;
  this.TOMBSTONE_1 = -1;
}
var Companion_instance_2;
function Companion_getInstance_2() {
  return Companion_instance_2;
}
function Itr(map) {
  this.map_1 = map;
  this.index_1 = 0;
  this.lastIndex_1 = -1;
  this.expectedModCount_1 = this.map_1.modCount_1;
  this.initNext_evzkid_k$();
}
protoOf(Itr).initNext_evzkid_k$ = function () {
  while (this.index_1 < this.map_1.length_1 && this.map_1.presenceArray_1[this.index_1] < 0) {
    this.index_1 = this.index_1 + 1 | 0;
  }
};
protoOf(Itr).hasNext_bitz1p_k$ = function () {
  return this.index_1 < this.map_1.length_1;
};
protoOf(Itr).remove_ldkf9o_k$ = function () {
  this.checkForComodification_o4dljl_k$();
  // Inline function 'kotlin.check' call
  if (!!(this.lastIndex_1 === -1)) {
    var message = 'Call next() before removing element from the iterator.';
    throw IllegalStateException_init_$Create$_0(toString_1(message));
  }
  this.map_1.checkIsMutable_h5js84_k$();
  removeEntryAt(this.map_1, this.lastIndex_1);
  this.lastIndex_1 = -1;
  this.expectedModCount_1 = this.map_1.modCount_1;
};
protoOf(Itr).checkForComodification_o4dljl_k$ = function () {
  if (!(this.map_1.modCount_1 === this.expectedModCount_1))
    throw ConcurrentModificationException_init_$Create$();
};
function KeysItr(map) {
  Itr.call(this, map);
}
protoOf(KeysItr).next_20eer_k$ = function () {
  this.checkForComodification_o4dljl_k$();
  if (this.index_1 >= this.map_1.length_1)
    throw NoSuchElementException_init_$Create$();
  var tmp = this;
  var _unary__edvuaz = this.index_1;
  this.index_1 = _unary__edvuaz + 1 | 0;
  tmp.lastIndex_1 = _unary__edvuaz;
  var result = this.map_1.keysArray_1[this.lastIndex_1];
  this.initNext_evzkid_k$();
  return result;
};
function ValuesItr(map) {
  Itr.call(this, map);
}
protoOf(ValuesItr).next_20eer_k$ = function () {
  this.checkForComodification_o4dljl_k$();
  if (this.index_1 >= this.map_1.length_1)
    throw NoSuchElementException_init_$Create$();
  var tmp = this;
  var _unary__edvuaz = this.index_1;
  this.index_1 = _unary__edvuaz + 1 | 0;
  tmp.lastIndex_1 = _unary__edvuaz;
  var result = ensureNotNull(this.map_1.valuesArray_1)[this.lastIndex_1];
  this.initNext_evzkid_k$();
  return result;
};
function EntriesItr(map) {
  Itr.call(this, map);
}
protoOf(EntriesItr).next_20eer_k$ = function () {
  this.checkForComodification_o4dljl_k$();
  if (this.index_1 >= this.map_1.length_1)
    throw NoSuchElementException_init_$Create$();
  var tmp = this;
  var _unary__edvuaz = this.index_1;
  this.index_1 = _unary__edvuaz + 1 | 0;
  tmp.lastIndex_1 = _unary__edvuaz;
  var result = new EntryRef(this.map_1, this.lastIndex_1);
  this.initNext_evzkid_k$();
  return result;
};
protoOf(EntriesItr).nextHashCode_b13whm_k$ = function () {
  if (this.index_1 >= this.map_1.length_1)
    throw NoSuchElementException_init_$Create$();
  var tmp = this;
  var _unary__edvuaz = this.index_1;
  this.index_1 = _unary__edvuaz + 1 | 0;
  tmp.lastIndex_1 = _unary__edvuaz;
  // Inline function 'kotlin.hashCode' call
  var tmp0_safe_receiver = this.map_1.keysArray_1[this.lastIndex_1];
  var tmp1_elvis_lhs = tmp0_safe_receiver == null ? null : hashCode_0(tmp0_safe_receiver);
  var tmp_0 = tmp1_elvis_lhs == null ? 0 : tmp1_elvis_lhs;
  // Inline function 'kotlin.hashCode' call
  var tmp0_safe_receiver_0 = ensureNotNull(this.map_1.valuesArray_1)[this.lastIndex_1];
  var tmp1_elvis_lhs_0 = tmp0_safe_receiver_0 == null ? null : hashCode_0(tmp0_safe_receiver_0);
  var result = tmp_0 ^ (tmp1_elvis_lhs_0 == null ? 0 : tmp1_elvis_lhs_0);
  this.initNext_evzkid_k$();
  return result;
};
protoOf(EntriesItr).nextAppendString_konuli_k$ = function (sb) {
  if (this.index_1 >= this.map_1.length_1)
    throw NoSuchElementException_init_$Create$();
  var tmp = this;
  var _unary__edvuaz = this.index_1;
  this.index_1 = _unary__edvuaz + 1 | 0;
  tmp.lastIndex_1 = _unary__edvuaz;
  var key = this.map_1.keysArray_1[this.lastIndex_1];
  if (equals(key, this.map_1))
    sb.append_22ad7x_k$('(this Map)');
  else
    sb.append_t8pm91_k$(key);
  sb.append_t84oo1_k$(_Char___init__impl__6a9atx(61));
  var value = ensureNotNull(this.map_1.valuesArray_1)[this.lastIndex_1];
  if (equals(value, this.map_1))
    sb.append_22ad7x_k$('(this Map)');
  else
    sb.append_t8pm91_k$(value);
  this.initNext_evzkid_k$();
};
function EntryRef(map, index) {
  this.map_1 = map;
  this.index_1 = index;
  this.expectedModCount_1 = this.map_1.modCount_1;
}
protoOf(EntryRef).get_key_18j28a_k$ = function () {
  checkForComodification(this);
  return this.map_1.keysArray_1[this.index_1];
};
protoOf(EntryRef).get_value_j01efc_k$ = function () {
  checkForComodification(this);
  return ensureNotNull(this.map_1.valuesArray_1)[this.index_1];
};
protoOf(EntryRef).equals = function (other) {
  var tmp;
  var tmp_0;
  if (!(other == null) ? isInterface(other, Entry) : false) {
    tmp_0 = equals(other.get_key_18j28a_k$(), this.get_key_18j28a_k$());
  } else {
    tmp_0 = false;
  }
  if (tmp_0) {
    tmp = equals(other.get_value_j01efc_k$(), this.get_value_j01efc_k$());
  } else {
    tmp = false;
  }
  return tmp;
};
protoOf(EntryRef).hashCode = function () {
  // Inline function 'kotlin.hashCode' call
  var tmp0_safe_receiver = this.get_key_18j28a_k$();
  var tmp1_elvis_lhs = tmp0_safe_receiver == null ? null : hashCode_0(tmp0_safe_receiver);
  var tmp = tmp1_elvis_lhs == null ? 0 : tmp1_elvis_lhs;
  // Inline function 'kotlin.hashCode' call
  var tmp0_safe_receiver_0 = this.get_value_j01efc_k$();
  var tmp1_elvis_lhs_0 = tmp0_safe_receiver_0 == null ? null : hashCode_0(tmp0_safe_receiver_0);
  return tmp ^ (tmp1_elvis_lhs_0 == null ? 0 : tmp1_elvis_lhs_0);
};
protoOf(EntryRef).toString = function () {
  return toString_0(this.get_key_18j28a_k$()) + '=' + toString_0(this.get_value_j01efc_k$());
};
function InternalHashMap(keysArray, valuesArray, presenceArray, hashArray, maxProbeDistance, length) {
  this.keysArray_1 = keysArray;
  this.valuesArray_1 = valuesArray;
  this.presenceArray_1 = presenceArray;
  this.hashArray_1 = hashArray;
  this.maxProbeDistance_1 = maxProbeDistance;
  this.length_1 = length;
  this.hashShift_1 = computeShift(Companion_instance_2, _get_hashSize__tftcho(this));
  this.modCount_1 = 0;
  this._size_1 = 0;
  this.isReadOnly_1 = false;
}
protoOf(InternalHashMap).get_size_woubt6_k$ = function () {
  return this._size_1;
};
protoOf(InternalHashMap).containsValue_yf2ykl_k$ = function (value) {
  return findValue(this, value) >= 0;
};
protoOf(InternalHashMap).get_wei43m_k$ = function (key) {
  var index = findKey(this, key);
  if (index < 0)
    return null;
  return ensureNotNull(this.valuesArray_1)[index];
};
protoOf(InternalHashMap).contains_vbgn2f_k$ = function (key) {
  return findKey(this, key) >= 0;
};
protoOf(InternalHashMap).put_4fpzoq_k$ = function (key, value) {
  var index = addKey(this, key);
  var valuesArray = allocateValuesArray(this);
  if (index < 0) {
    var oldValue = valuesArray[(-index | 0) - 1 | 0];
    valuesArray[(-index | 0) - 1 | 0] = value;
    return oldValue;
  } else {
    valuesArray[index] = value;
    return null;
  }
};
protoOf(InternalHashMap).clear_j9egeb_k$ = function () {
  this.checkIsMutable_h5js84_k$();
  var inductionVariable = 0;
  var last = this.length_1 - 1 | 0;
  if (inductionVariable <= last)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var hash = this.presenceArray_1[i];
      if (hash >= 0) {
        this.hashArray_1[hash] = 0;
        this.presenceArray_1[i] = -1;
      }
    }
     while (!(i === last));
  resetRange(this.keysArray_1, 0, this.length_1);
  var tmp0_safe_receiver = this.valuesArray_1;
  if (tmp0_safe_receiver == null)
    null;
  else {
    resetRange(tmp0_safe_receiver, 0, this.length_1);
  }
  this._size_1 = 0;
  this.length_1 = 0;
  registerModification(this);
};
protoOf(InternalHashMap).equals = function (other) {
  var tmp;
  if (other === this) {
    tmp = true;
  } else {
    var tmp_0;
    if (!(other == null) ? isInterface(other, KtMap) : false) {
      tmp_0 = contentEquals(this, other);
    } else {
      tmp_0 = false;
    }
    tmp = tmp_0;
  }
  return tmp;
};
protoOf(InternalHashMap).hashCode = function () {
  var result = 0;
  var it = this.entriesIterator_or017i_k$();
  while (it.hasNext_bitz1p_k$()) {
    result = result + it.nextHashCode_b13whm_k$() | 0;
  }
  return result;
};
protoOf(InternalHashMap).toString = function () {
  var sb = StringBuilder_init_$Create$(2 + imul_0(this._size_1, 3) | 0);
  sb.append_22ad7x_k$('{');
  var i = 0;
  var it = this.entriesIterator_or017i_k$();
  while (it.hasNext_bitz1p_k$()) {
    if (i > 0) {
      sb.append_22ad7x_k$(', ');
    }
    it.nextAppendString_konuli_k$(sb);
    i = i + 1 | 0;
  }
  sb.append_22ad7x_k$('}');
  return sb.toString();
};
protoOf(InternalHashMap).checkIsMutable_h5js84_k$ = function () {
  if (this.isReadOnly_1)
    throw UnsupportedOperationException_init_$Create$();
};
protoOf(InternalHashMap).containsEntry_jg6xfi_k$ = function (entry) {
  var index = findKey(this, entry.get_key_18j28a_k$());
  if (index < 0)
    return false;
  return equals(ensureNotNull(this.valuesArray_1)[index], entry.get_value_j01efc_k$());
};
protoOf(InternalHashMap).containsOtherEntry_yvdc55_k$ = function (entry) {
  return this.containsEntry_jg6xfi_k$(isInterface(entry, Entry) ? entry : THROW_CCE());
};
protoOf(InternalHashMap).keysIterator_mjslfm_k$ = function () {
  return new KeysItr(this);
};
protoOf(InternalHashMap).valuesIterator_3ptos0_k$ = function () {
  return new ValuesItr(this);
};
protoOf(InternalHashMap).entriesIterator_or017i_k$ = function () {
  return new EntriesItr(this);
};
function InternalMap() {
}
function LinkedHashMap_init_$Init$($this) {
  HashMap_init_$Init$_0($this);
  LinkedHashMap.call($this);
  return $this;
}
function LinkedHashMap_init_$Create$() {
  return LinkedHashMap_init_$Init$(objectCreate(protoOf(LinkedHashMap)));
}
function LinkedHashMap_init_$Init$_0(initialCapacity, $this) {
  HashMap_init_$Init$_2(initialCapacity, $this);
  LinkedHashMap.call($this);
  return $this;
}
function LinkedHashMap_init_$Create$_0(initialCapacity) {
  return LinkedHashMap_init_$Init$_0(initialCapacity, objectCreate(protoOf(LinkedHashMap)));
}
protoOf(LinkedHashMap).checkIsMutable_jn1ih0_k$ = function () {
  return this.internalMap_1.checkIsMutable_h5js84_k$();
};
function LinkedHashMap() {
}
function LinkedHashSet_init_$Init$($this) {
  HashSet_init_$Init$_0($this);
  LinkedHashSet.call($this);
  return $this;
}
function LinkedHashSet_init_$Create$() {
  return LinkedHashSet_init_$Init$(objectCreate(protoOf(LinkedHashSet)));
}
function LinkedHashSet_init_$Init$_0(elements, $this) {
  HashSet_init_$Init$_1(elements, $this);
  LinkedHashSet.call($this);
  return $this;
}
function LinkedHashSet_init_$Create$_0(elements) {
  return LinkedHashSet_init_$Init$_0(elements, objectCreate(protoOf(LinkedHashSet)));
}
protoOf(LinkedHashSet).checkIsMutable_jn1ih0_k$ = function () {
  return this.internalMap_1.checkIsMutable_h5js84_k$();
};
function LinkedHashSet() {
}
function RandomAccess() {
}
function UnsupportedOperationException_init_$Init$($this) {
  RuntimeException_init_$Init$($this);
  UnsupportedOperationException.call($this);
  return $this;
}
function UnsupportedOperationException_init_$Create$() {
  var tmp = UnsupportedOperationException_init_$Init$(objectCreate(protoOf(UnsupportedOperationException)));
  captureStack(tmp, UnsupportedOperationException_init_$Create$);
  return tmp;
}
function UnsupportedOperationException_init_$Init$_0(message, $this) {
  RuntimeException_init_$Init$_0(message, $this);
  UnsupportedOperationException.call($this);
  return $this;
}
function UnsupportedOperationException_init_$Create$_0(message) {
  var tmp = UnsupportedOperationException_init_$Init$_0(message, objectCreate(protoOf(UnsupportedOperationException)));
  captureStack(tmp, UnsupportedOperationException_init_$Create$_0);
  return tmp;
}
function UnsupportedOperationException() {
  captureStack(this, UnsupportedOperationException);
}
function IllegalStateException_init_$Init$($this) {
  RuntimeException_init_$Init$($this);
  IllegalStateException.call($this);
  return $this;
}
function IllegalStateException_init_$Create$() {
  var tmp = IllegalStateException_init_$Init$(objectCreate(protoOf(IllegalStateException)));
  captureStack(tmp, IllegalStateException_init_$Create$);
  return tmp;
}
function IllegalStateException_init_$Init$_0(message, $this) {
  RuntimeException_init_$Init$_0(message, $this);
  IllegalStateException.call($this);
  return $this;
}
function IllegalStateException_init_$Create$_0(message) {
  var tmp = IllegalStateException_init_$Init$_0(message, objectCreate(protoOf(IllegalStateException)));
  captureStack(tmp, IllegalStateException_init_$Create$_0);
  return tmp;
}
function IllegalStateException() {
  captureStack(this, IllegalStateException);
}
function IllegalArgumentException_init_$Init$($this) {
  RuntimeException_init_$Init$($this);
  IllegalArgumentException.call($this);
  return $this;
}
function IllegalArgumentException_init_$Create$() {
  var tmp = IllegalArgumentException_init_$Init$(objectCreate(protoOf(IllegalArgumentException)));
  captureStack(tmp, IllegalArgumentException_init_$Create$);
  return tmp;
}
function IllegalArgumentException_init_$Init$_0(message, $this) {
  RuntimeException_init_$Init$_0(message, $this);
  IllegalArgumentException.call($this);
  return $this;
}
function IllegalArgumentException_init_$Create$_0(message) {
  var tmp = IllegalArgumentException_init_$Init$_0(message, objectCreate(protoOf(IllegalArgumentException)));
  captureStack(tmp, IllegalArgumentException_init_$Create$_0);
  return tmp;
}
function IllegalArgumentException() {
  captureStack(this, IllegalArgumentException);
}
function RuntimeException_init_$Init$($this) {
  Exception_init_$Init$($this);
  RuntimeException.call($this);
  return $this;
}
function RuntimeException_init_$Create$() {
  var tmp = RuntimeException_init_$Init$(objectCreate(protoOf(RuntimeException)));
  captureStack(tmp, RuntimeException_init_$Create$);
  return tmp;
}
function RuntimeException_init_$Init$_0(message, $this) {
  Exception_init_$Init$_0(message, $this);
  RuntimeException.call($this);
  return $this;
}
function RuntimeException_init_$Create$_0(message) {
  var tmp = RuntimeException_init_$Init$_0(message, objectCreate(protoOf(RuntimeException)));
  captureStack(tmp, RuntimeException_init_$Create$_0);
  return tmp;
}
function RuntimeException() {
  captureStack(this, RuntimeException);
}
function Exception_init_$Init$($this) {
  extendThrowable($this);
  Exception.call($this);
  return $this;
}
function Exception_init_$Create$() {
  var tmp = Exception_init_$Init$(objectCreate(protoOf(Exception)));
  captureStack(tmp, Exception_init_$Create$);
  return tmp;
}
function Exception_init_$Init$_0(message, $this) {
  extendThrowable($this, message);
  Exception.call($this);
  return $this;
}
function Exception_init_$Create$_0(message) {
  var tmp = Exception_init_$Init$_0(message, objectCreate(protoOf(Exception)));
  captureStack(tmp, Exception_init_$Create$_0);
  return tmp;
}
function Exception() {
  captureStack(this, Exception);
}
function NoSuchElementException_init_$Init$($this) {
  RuntimeException_init_$Init$($this);
  NoSuchElementException.call($this);
  return $this;
}
function NoSuchElementException_init_$Create$() {
  var tmp = NoSuchElementException_init_$Init$(objectCreate(protoOf(NoSuchElementException)));
  captureStack(tmp, NoSuchElementException_init_$Create$);
  return tmp;
}
function NoSuchElementException_init_$Init$_0(message, $this) {
  RuntimeException_init_$Init$_0(message, $this);
  NoSuchElementException.call($this);
  return $this;
}
function NoSuchElementException_init_$Create$_0(message) {
  var tmp = NoSuchElementException_init_$Init$_0(message, objectCreate(protoOf(NoSuchElementException)));
  captureStack(tmp, NoSuchElementException_init_$Create$_0);
  return tmp;
}
function NoSuchElementException() {
  captureStack(this, NoSuchElementException);
}
function IndexOutOfBoundsException_init_$Init$($this) {
  RuntimeException_init_$Init$($this);
  IndexOutOfBoundsException.call($this);
  return $this;
}
function IndexOutOfBoundsException_init_$Create$() {
  var tmp = IndexOutOfBoundsException_init_$Init$(objectCreate(protoOf(IndexOutOfBoundsException)));
  captureStack(tmp, IndexOutOfBoundsException_init_$Create$);
  return tmp;
}
function IndexOutOfBoundsException_init_$Init$_0(message, $this) {
  RuntimeException_init_$Init$_0(message, $this);
  IndexOutOfBoundsException.call($this);
  return $this;
}
function IndexOutOfBoundsException_init_$Create$_0(message) {
  var tmp = IndexOutOfBoundsException_init_$Init$_0(message, objectCreate(protoOf(IndexOutOfBoundsException)));
  captureStack(tmp, IndexOutOfBoundsException_init_$Create$_0);
  return tmp;
}
function IndexOutOfBoundsException() {
  captureStack(this, IndexOutOfBoundsException);
}
function NumberFormatException_init_$Init$($this) {
  IllegalArgumentException_init_$Init$($this);
  NumberFormatException.call($this);
  return $this;
}
function NumberFormatException_init_$Create$() {
  var tmp = NumberFormatException_init_$Init$(objectCreate(protoOf(NumberFormatException)));
  captureStack(tmp, NumberFormatException_init_$Create$);
  return tmp;
}
function NumberFormatException_init_$Init$_0(message, $this) {
  IllegalArgumentException_init_$Init$_0(message, $this);
  NumberFormatException.call($this);
  return $this;
}
function NumberFormatException_init_$Create$_0(message) {
  var tmp = NumberFormatException_init_$Init$_0(message, objectCreate(protoOf(NumberFormatException)));
  captureStack(tmp, NumberFormatException_init_$Create$_0);
  return tmp;
}
function NumberFormatException() {
  captureStack(this, NumberFormatException);
}
function ArithmeticException_init_$Init$($this) {
  RuntimeException_init_$Init$($this);
  ArithmeticException.call($this);
  return $this;
}
function ArithmeticException_init_$Create$() {
  var tmp = ArithmeticException_init_$Init$(objectCreate(protoOf(ArithmeticException)));
  captureStack(tmp, ArithmeticException_init_$Create$);
  return tmp;
}
function ArithmeticException_init_$Init$_0(message, $this) {
  RuntimeException_init_$Init$_0(message, $this);
  ArithmeticException.call($this);
  return $this;
}
function ArithmeticException_init_$Create$_0(message) {
  var tmp = ArithmeticException_init_$Init$_0(message, objectCreate(protoOf(ArithmeticException)));
  captureStack(tmp, ArithmeticException_init_$Create$_0);
  return tmp;
}
function ArithmeticException() {
  captureStack(this, ArithmeticException);
}
function ConcurrentModificationException_init_$Init$($this) {
  RuntimeException_init_$Init$($this);
  ConcurrentModificationException.call($this);
  return $this;
}
function ConcurrentModificationException_init_$Create$() {
  var tmp = ConcurrentModificationException_init_$Init$(objectCreate(protoOf(ConcurrentModificationException)));
  captureStack(tmp, ConcurrentModificationException_init_$Create$);
  return tmp;
}
function ConcurrentModificationException_init_$Init$_0(message, $this) {
  RuntimeException_init_$Init$_0(message, $this);
  ConcurrentModificationException.call($this);
  return $this;
}
function ConcurrentModificationException_init_$Create$_0(message) {
  var tmp = ConcurrentModificationException_init_$Init$_0(message, objectCreate(protoOf(ConcurrentModificationException)));
  captureStack(tmp, ConcurrentModificationException_init_$Create$_0);
  return tmp;
}
function ConcurrentModificationException() {
  captureStack(this, ConcurrentModificationException);
}
function NoWhenBranchMatchedException_init_$Init$($this) {
  RuntimeException_init_$Init$($this);
  NoWhenBranchMatchedException.call($this);
  return $this;
}
function NoWhenBranchMatchedException_init_$Create$() {
  var tmp = NoWhenBranchMatchedException_init_$Init$(objectCreate(protoOf(NoWhenBranchMatchedException)));
  captureStack(tmp, NoWhenBranchMatchedException_init_$Create$);
  return tmp;
}
function NoWhenBranchMatchedException() {
  captureStack(this, NoWhenBranchMatchedException);
}
function NullPointerException_init_$Init$($this) {
  RuntimeException_init_$Init$($this);
  NullPointerException.call($this);
  return $this;
}
function NullPointerException_init_$Create$() {
  var tmp = NullPointerException_init_$Init$(objectCreate(protoOf(NullPointerException)));
  captureStack(tmp, NullPointerException_init_$Create$);
  return tmp;
}
function NullPointerException() {
  captureStack(this, NullPointerException);
}
function ClassCastException_init_$Init$($this) {
  RuntimeException_init_$Init$($this);
  ClassCastException.call($this);
  return $this;
}
function ClassCastException_init_$Create$() {
  var tmp = ClassCastException_init_$Init$(objectCreate(protoOf(ClassCastException)));
  captureStack(tmp, ClassCastException_init_$Create$);
  return tmp;
}
function ClassCastException() {
  captureStack(this, ClassCastException);
}
function lazy(initializer) {
  return new UnsafeLazyImpl(initializer);
}
function fillFrom(src, dst) {
  var srcLen = src.length;
  var dstLen = dst.length;
  var index = 0;
  // Inline function 'kotlin.js.unsafeCast' call
  var arr = dst;
  while (index < srcLen && index < dstLen) {
    var tmp = index;
    var _unary__edvuaz = index;
    index = _unary__edvuaz + 1 | 0;
    arr[tmp] = src[_unary__edvuaz];
  }
  return dst;
}
function arrayCopyResize(source, newSize, defaultValue) {
  // Inline function 'kotlin.js.unsafeCast' call
  var result = source.slice(0, newSize);
  // Inline function 'kotlin.copyArrayType' call
  if (source.$type$ !== undefined) {
    result.$type$ = source.$type$;
  }
  var index = source.length;
  if (newSize > index) {
    // Inline function 'kotlin.js.asDynamic' call
    result.length = newSize;
    while (index < newSize) {
      var _unary__edvuaz = index;
      index = _unary__edvuaz + 1 | 0;
      result[_unary__edvuaz] = defaultValue;
    }
  }
  return result;
}
function abs_0(n) {
  return n < 0 ? -n | 0 | 0 : n;
}
function round(x) {
  if (!(x % 0.5 === 0.0)) {
    return Math.round(x);
  }
  // Inline function 'kotlin.math.floor' call
  var floor = Math.floor(x);
  var tmp;
  if (floor % 2 === 0.0) {
    tmp = floor;
  } else {
    // Inline function 'kotlin.math.ceil' call
    tmp = Math.ceil(x);
  }
  return tmp;
}
function get_INV_2_26() {
  _init_properties_PlatformRandom_kt__6kjv62();
  return INV_2_26;
}
var INV_2_26;
function get_INV_2_53() {
  _init_properties_PlatformRandom_kt__6kjv62();
  return INV_2_53;
}
var INV_2_53;
function doubleFromParts(hi26, low27) {
  _init_properties_PlatformRandom_kt__6kjv62();
  return hi26 * get_INV_2_26() + low27 * get_INV_2_53();
}
function defaultPlatformRandom() {
  _init_properties_PlatformRandom_kt__6kjv62();
  // Inline function 'kotlin.js.unsafeCast' call
  var tmp$ret$0 = Math.random() * Math.pow(2, 32) | 0;
  return Random_0(tmp$ret$0);
}
var properties_initialized_PlatformRandom_kt_uibhw8;
function _init_properties_PlatformRandom_kt__6kjv62() {
  if (!properties_initialized_PlatformRandom_kt_uibhw8) {
    properties_initialized_PlatformRandom_kt_uibhw8 = true;
    // Inline function 'kotlin.math.pow' call
    INV_2_26 = Math.pow(2.0, -26);
    // Inline function 'kotlin.math.pow' call
    INV_2_53 = Math.pow(2.0, -53);
  }
}
function PrimitiveKClassImpl(jClass, givenSimpleName, isInstanceFunction) {
  KClassImpl.call(this);
  this.jClass_1 = jClass;
  this.givenSimpleName_1 = givenSimpleName;
  this.isInstanceFunction_1 = isInstanceFunction;
}
protoOf(PrimitiveKClassImpl).get_jClass_i6cf5d_k$ = function () {
  return this.jClass_1;
};
protoOf(PrimitiveKClassImpl).equals = function (other) {
  if (!(other instanceof PrimitiveKClassImpl))
    return false;
  return protoOf(KClassImpl).equals.call(this, other) && this.givenSimpleName_1 === other.givenSimpleName_1;
};
protoOf(PrimitiveKClassImpl).get_simpleName_r6f8py_k$ = function () {
  return this.givenSimpleName_1;
};
function KClassImpl() {
}
protoOf(KClassImpl).equals = function (other) {
  var tmp;
  if (other instanceof NothingKClassImpl) {
    tmp = false;
  } else {
    if (other instanceof KClassImpl) {
      tmp = equals(this.get_jClass_i6cf5d_k$(), other.get_jClass_i6cf5d_k$());
    } else {
      tmp = false;
    }
  }
  return tmp;
};
protoOf(KClassImpl).hashCode = function () {
  var tmp0_safe_receiver = this.get_simpleName_r6f8py_k$();
  var tmp1_elvis_lhs = tmp0_safe_receiver == null ? null : getStringHashCode(tmp0_safe_receiver);
  return tmp1_elvis_lhs == null ? 0 : tmp1_elvis_lhs;
};
protoOf(KClassImpl).toString = function () {
  return 'class ' + this.get_simpleName_r6f8py_k$();
};
function NothingKClassImpl() {
}
function KProperty1() {
}
function StringBuilder_init_$Init$(capacity, $this) {
  StringBuilder_init_$Init$_0($this);
  return $this;
}
function StringBuilder_init_$Create$(capacity) {
  return StringBuilder_init_$Init$(capacity, objectCreate(protoOf(StringBuilder)));
}
function StringBuilder_init_$Init$_0($this) {
  StringBuilder.call($this, '');
  return $this;
}
function StringBuilder_init_$Create$_0() {
  return StringBuilder_init_$Init$_0(objectCreate(protoOf(StringBuilder)));
}
function StringBuilder(content) {
  this.string_1 = content;
}
protoOf(StringBuilder).get_length_g42xv3_k$ = function () {
  // Inline function 'kotlin.js.asDynamic' call
  return this.string_1.length;
};
protoOf(StringBuilder).get_kdzpvg_k$ = function (index) {
  // Inline function 'kotlin.text.getOrElse' call
  var this_0 = this.string_1;
  var tmp;
  if (0 <= index ? index <= (charSequenceLength(this_0) - 1 | 0) : false) {
    tmp = charSequenceGet(this_0, index);
  } else {
    throw IndexOutOfBoundsException_init_$Create$_0('index: ' + index + ', length: ' + this.get_length_g42xv3_k$() + '}');
  }
  return tmp;
};
protoOf(StringBuilder).subSequence_hm5hnj_k$ = function (startIndex, endIndex) {
  return substring(this.string_1, startIndex, endIndex);
};
protoOf(StringBuilder).append_t84oo1_k$ = function (value) {
  this.string_1 = this.string_1 + toString(value);
  return this;
};
protoOf(StringBuilder).append_jgojdo_k$ = function (value) {
  this.string_1 = this.string_1 + toString_0(value);
  return this;
};
protoOf(StringBuilder).append_t8pm91_k$ = function (value) {
  this.string_1 = this.string_1 + toString_0(value);
  return this;
};
protoOf(StringBuilder).append_g4kq45_k$ = function (value) {
  this.string_1 = this.string_1 + value;
  return this;
};
protoOf(StringBuilder).append_uppzia_k$ = function (value) {
  return this.append_22ad7x_k$(value.toString());
};
protoOf(StringBuilder).append_nba67c_k$ = function (value) {
  return this.append_22ad7x_k$(value.toString());
};
protoOf(StringBuilder).append_22ad7x_k$ = function (value) {
  var tmp = this;
  var tmp_0 = this.string_1;
  tmp.string_1 = tmp_0 + (value == null ? 'null' : value);
  return this;
};
protoOf(StringBuilder).toString = function () {
  return this.string_1;
};
function uppercaseChar(_this__u8e3s4) {
  // Inline function 'kotlin.text.uppercase' call
  // Inline function 'kotlin.js.asDynamic' call
  // Inline function 'kotlin.js.unsafeCast' call
  var uppercase = toString(_this__u8e3s4).toUpperCase();
  return uppercase.length > 1 ? _this__u8e3s4 : charCodeAt(uppercase, 0);
}
function isWhitespace(_this__u8e3s4) {
  return isWhitespaceImpl(_this__u8e3s4);
}
function checkRadix(radix) {
  if (!(2 <= radix ? radix <= 36 : false)) {
    throw IllegalArgumentException_init_$Create$_0('radix ' + radix + ' was not in valid range 2..36');
  }
  return radix;
}
function toString_2(_this__u8e3s4, radix) {
  // Inline function 'kotlin.js.asDynamic' call
  return _this__u8e3s4.toString(checkRadix(radix));
}
function toDoubleOrNull(_this__u8e3s4) {
  // Inline function 'kotlin.js.asDynamic' call
  // Inline function 'kotlin.js.unsafeCast' call
  // Inline function 'kotlin.takeIf' call
  var this_0 = +_this__u8e3s4;
  var tmp;
  if (!(isNaN_0(this_0) && !isNaN_1(_this__u8e3s4) || (this_0 === 0.0 && isBlank(_this__u8e3s4)))) {
    tmp = this_0;
  } else {
    tmp = null;
  }
  return tmp;
}
function toLong(_this__u8e3s4) {
  var tmp0_elvis_lhs = toLongOrNull(_this__u8e3s4);
  var tmp;
  if (tmp0_elvis_lhs == null) {
    numberFormatError(_this__u8e3s4);
  } else {
    tmp = tmp0_elvis_lhs;
  }
  return tmp;
}
function toInt(_this__u8e3s4) {
  var tmp0_elvis_lhs = toIntOrNull(_this__u8e3s4);
  var tmp;
  if (tmp0_elvis_lhs == null) {
    numberFormatError(_this__u8e3s4);
  } else {
    tmp = tmp0_elvis_lhs;
  }
  return tmp;
}
function isNaN_1(_this__u8e3s4) {
  // Inline function 'kotlin.text.lowercase' call
  // Inline function 'kotlin.js.asDynamic' call
  switch (_this__u8e3s4.toLowerCase()) {
    case 'nan':
    case '+nan':
    case '-nan':
      return true;
    default:
      return false;
  }
}
function digitOf(char, radix) {
  // Inline function 'kotlin.let' call
  var it = Char__compareTo_impl_ypi4mb(char, _Char___init__impl__6a9atx(48)) >= 0 && Char__compareTo_impl_ypi4mb(char, _Char___init__impl__6a9atx(57)) <= 0 ? Char__minus_impl_a2frrh(char, _Char___init__impl__6a9atx(48)) : Char__compareTo_impl_ypi4mb(char, _Char___init__impl__6a9atx(65)) >= 0 && Char__compareTo_impl_ypi4mb(char, _Char___init__impl__6a9atx(90)) <= 0 ? Char__minus_impl_a2frrh(char, _Char___init__impl__6a9atx(65)) + 10 | 0 : Char__compareTo_impl_ypi4mb(char, _Char___init__impl__6a9atx(97)) >= 0 && Char__compareTo_impl_ypi4mb(char, _Char___init__impl__6a9atx(122)) <= 0 ? Char__minus_impl_a2frrh(char, _Char___init__impl__6a9atx(97)) + 10 | 0 : Char__compareTo_impl_ypi4mb(char, _Char___init__impl__6a9atx(128)) < 0 ? -1 : Char__compareTo_impl_ypi4mb(char, _Char___init__impl__6a9atx(65313)) >= 0 && Char__compareTo_impl_ypi4mb(char, _Char___init__impl__6a9atx(65338)) <= 0 ? Char__minus_impl_a2frrh(char, _Char___init__impl__6a9atx(65313)) + 10 | 0 : Char__compareTo_impl_ypi4mb(char, _Char___init__impl__6a9atx(65345)) >= 0 && Char__compareTo_impl_ypi4mb(char, _Char___init__impl__6a9atx(65370)) <= 0 ? Char__minus_impl_a2frrh(char, _Char___init__impl__6a9atx(65345)) + 10 | 0 : digitToIntImpl(char);
  return it >= radix ? -1 : it;
}
var STRING_CASE_INSENSITIVE_ORDER;
function substring(_this__u8e3s4, startIndex, endIndex) {
  _init_properties_stringJs_kt__bg7zye();
  // Inline function 'kotlin.js.asDynamic' call
  return _this__u8e3s4.substring(startIndex, endIndex);
}
function compareTo_0(_this__u8e3s4, other, ignoreCase) {
  ignoreCase = ignoreCase === VOID ? false : ignoreCase;
  _init_properties_stringJs_kt__bg7zye();
  if (ignoreCase) {
    var n1 = _this__u8e3s4.length;
    var n2 = other.length;
    // Inline function 'kotlin.comparisons.minOf' call
    var min = Math.min(n1, n2);
    if (min === 0)
      return n1 - n2 | 0;
    var inductionVariable = 0;
    if (inductionVariable < min)
      do {
        var index = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var thisChar = charCodeAt(_this__u8e3s4, index);
        var otherChar = charCodeAt(other, index);
        if (!(thisChar === otherChar)) {
          thisChar = uppercaseChar(thisChar);
          otherChar = uppercaseChar(otherChar);
          if (!(thisChar === otherChar)) {
            // Inline function 'kotlin.text.lowercaseChar' call
            // Inline function 'kotlin.text.lowercase' call
            var this_0 = thisChar;
            // Inline function 'kotlin.js.asDynamic' call
            // Inline function 'kotlin.js.unsafeCast' call
            var tmp$ret$2 = toString(this_0).toLowerCase();
            thisChar = charCodeAt(tmp$ret$2, 0);
            // Inline function 'kotlin.text.lowercaseChar' call
            // Inline function 'kotlin.text.lowercase' call
            var this_1 = otherChar;
            // Inline function 'kotlin.js.asDynamic' call
            // Inline function 'kotlin.js.unsafeCast' call
            var tmp$ret$6 = toString(this_1).toLowerCase();
            otherChar = charCodeAt(tmp$ret$6, 0);
            if (!(thisChar === otherChar)) {
              return Char__compareTo_impl_ypi4mb(thisChar, otherChar);
            }
          }
        }
      }
       while (inductionVariable < min);
    return n1 - n2 | 0;
  } else {
    return compareTo(_this__u8e3s4, other);
  }
}
function sam$kotlin_Comparator$0(function_0) {
  this.function_1 = function_0;
}
protoOf(sam$kotlin_Comparator$0).compare_bczr_k$ = function (a, b) {
  return this.function_1(a, b);
};
protoOf(sam$kotlin_Comparator$0).compare = function (a, b) {
  return this.compare_bczr_k$(a, b);
};
protoOf(sam$kotlin_Comparator$0).getFunctionDelegate_jtodtf_k$ = function () {
  return this.function_1;
};
protoOf(sam$kotlin_Comparator$0).equals = function (other) {
  var tmp;
  if (!(other == null) ? isInterface(other, Comparator) : false) {
    var tmp_0;
    if (!(other == null) ? isInterface(other, FunctionAdapter) : false) {
      tmp_0 = equals(this.getFunctionDelegate_jtodtf_k$(), other.getFunctionDelegate_jtodtf_k$());
    } else {
      tmp_0 = false;
    }
    tmp = tmp_0;
  } else {
    tmp = false;
  }
  return tmp;
};
protoOf(sam$kotlin_Comparator$0).hashCode = function () {
  return hashCode_0(this.getFunctionDelegate_jtodtf_k$());
};
function STRING_CASE_INSENSITIVE_ORDER$lambda(a, b) {
  _init_properties_stringJs_kt__bg7zye();
  return compareTo_0(a, b, true);
}
var properties_initialized_stringJs_kt_nta8o4;
function _init_properties_stringJs_kt__bg7zye() {
  if (!properties_initialized_stringJs_kt_nta8o4) {
    properties_initialized_stringJs_kt_nta8o4 = true;
    var tmp = STRING_CASE_INSENSITIVE_ORDER$lambda;
    STRING_CASE_INSENSITIVE_ORDER = new sam$kotlin_Comparator$0(tmp);
  }
}
function startsWith(_this__u8e3s4, prefix, ignoreCase) {
  ignoreCase = ignoreCase === VOID ? false : ignoreCase;
  if (!ignoreCase) {
    // Inline function 'kotlin.text.nativeStartsWith' call
    // Inline function 'kotlin.js.asDynamic' call
    return _this__u8e3s4.startsWith(prefix, 0);
  } else
    return regionMatches(_this__u8e3s4, 0, prefix, 0, prefix.length, ignoreCase);
}
function regionMatches(_this__u8e3s4, thisOffset, other, otherOffset, length, ignoreCase) {
  ignoreCase = ignoreCase === VOID ? false : ignoreCase;
  return regionMatchesImpl(_this__u8e3s4, thisOffset, other, otherOffset, length, ignoreCase);
}
function AbstractCollection$toString$lambda(this$0) {
  return function (it) {
    return it === this$0 ? '(this Collection)' : toString_0(it);
  };
}
function AbstractCollection() {
}
protoOf(AbstractCollection).contains_aljjnj_k$ = function (element) {
  var tmp$ret$0;
  $l$block_0: {
    // Inline function 'kotlin.collections.any' call
    var tmp;
    if (isInterface(this, Collection)) {
      tmp = this.isEmpty_y1axqb_k$();
    } else {
      tmp = false;
    }
    if (tmp) {
      tmp$ret$0 = false;
      break $l$block_0;
    }
    var _iterator__ex2g4s = this.iterator_jk1svi_k$();
    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
      var element_0 = _iterator__ex2g4s.next_20eer_k$();
      if (equals(element_0, element)) {
        tmp$ret$0 = true;
        break $l$block_0;
      }
    }
    tmp$ret$0 = false;
  }
  return tmp$ret$0;
};
protoOf(AbstractCollection).containsAll_bwkf3g_k$ = function (elements) {
  var tmp$ret$0;
  $l$block_0: {
    // Inline function 'kotlin.collections.all' call
    var tmp;
    if (isInterface(elements, Collection)) {
      tmp = elements.isEmpty_y1axqb_k$();
    } else {
      tmp = false;
    }
    if (tmp) {
      tmp$ret$0 = true;
      break $l$block_0;
    }
    var _iterator__ex2g4s = elements.iterator_jk1svi_k$();
    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
      var element = _iterator__ex2g4s.next_20eer_k$();
      if (!this.contains_aljjnj_k$(element)) {
        tmp$ret$0 = false;
        break $l$block_0;
      }
    }
    tmp$ret$0 = true;
  }
  return tmp$ret$0;
};
protoOf(AbstractCollection).isEmpty_y1axqb_k$ = function () {
  return this.get_size_woubt6_k$() === 0;
};
protoOf(AbstractCollection).toString = function () {
  return joinToString_0(this, ', ', '[', ']', VOID, VOID, AbstractCollection$toString$lambda(this));
};
protoOf(AbstractCollection).toArray = function () {
  return collectionToArray(this);
};
function Companion_3() {
  this.maxArraySize_1 = 2147483639;
}
protoOf(Companion_3).checkElementIndex_s0yg86_k$ = function (index, size) {
  if (index < 0 || index >= size) {
    throw IndexOutOfBoundsException_init_$Create$_0('index: ' + index + ', size: ' + size);
  }
};
protoOf(Companion_3).checkPositionIndex_w4k0on_k$ = function (index, size) {
  if (index < 0 || index > size) {
    throw IndexOutOfBoundsException_init_$Create$_0('index: ' + index + ', size: ' + size);
  }
};
protoOf(Companion_3).newCapacity_k5ozfy_k$ = function (oldCapacity, minCapacity) {
  var newCapacity = oldCapacity + (oldCapacity >> 1) | 0;
  if ((newCapacity - minCapacity | 0) < 0)
    newCapacity = minCapacity;
  if ((newCapacity - 2147483639 | 0) > 0)
    newCapacity = minCapacity > 2147483639 ? 2147483647 : 2147483639;
  return newCapacity;
};
protoOf(Companion_3).orderedHashCode_srkix_k$ = function (c) {
  var hashCode = 1;
  var _iterator__ex2g4s = c.iterator_jk1svi_k$();
  while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
    var e = _iterator__ex2g4s.next_20eer_k$();
    var tmp = imul_0(31, hashCode);
    var tmp1_elvis_lhs = e == null ? null : hashCode_0(e);
    hashCode = tmp + (tmp1_elvis_lhs == null ? 0 : tmp1_elvis_lhs) | 0;
  }
  return hashCode;
};
protoOf(Companion_3).orderedEquals_jt170c_k$ = function (c, other) {
  if (!(c.get_size_woubt6_k$() === other.get_size_woubt6_k$()))
    return false;
  var otherIterator = other.iterator_jk1svi_k$();
  var _iterator__ex2g4s = c.iterator_jk1svi_k$();
  while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
    var elem = _iterator__ex2g4s.next_20eer_k$();
    var elemOther = otherIterator.next_20eer_k$();
    if (!equals(elem, elemOther)) {
      return false;
    }
  }
  return true;
};
var Companion_instance_3;
function Companion_getInstance_3() {
  return Companion_instance_3;
}
function toString_3($this, entry) {
  return toString_4($this, entry.get_key_18j28a_k$()) + '=' + toString_4($this, entry.get_value_j01efc_k$());
}
function toString_4($this, o) {
  return o === $this ? '(this Map)' : toString_0(o);
}
function implFindEntry($this, key) {
  var tmp0 = $this.get_entries_p20ztl_k$();
  var tmp$ret$0;
  $l$block: {
    // Inline function 'kotlin.collections.firstOrNull' call
    var _iterator__ex2g4s = tmp0.iterator_jk1svi_k$();
    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
      var element = _iterator__ex2g4s.next_20eer_k$();
      if (equals(element.get_key_18j28a_k$(), key)) {
        tmp$ret$0 = element;
        break $l$block;
      }
    }
    tmp$ret$0 = null;
  }
  return tmp$ret$0;
}
function Companion_4() {
}
var Companion_instance_4;
function Companion_getInstance_4() {
  return Companion_instance_4;
}
function AbstractMap$toString$lambda(this$0) {
  return function (it) {
    return toString_3(this$0, it);
  };
}
function AbstractMap() {
  this._keys_1 = null;
  this._values_1 = null;
}
protoOf(AbstractMap).containsKey_aw81wo_k$ = function (key) {
  return !(implFindEntry(this, key) == null);
};
protoOf(AbstractMap).containsValue_yf2ykl_k$ = function (value) {
  var tmp0 = this.get_entries_p20ztl_k$();
  var tmp$ret$0;
  $l$block_0: {
    // Inline function 'kotlin.collections.any' call
    var tmp;
    if (isInterface(tmp0, Collection)) {
      tmp = tmp0.isEmpty_y1axqb_k$();
    } else {
      tmp = false;
    }
    if (tmp) {
      tmp$ret$0 = false;
      break $l$block_0;
    }
    var _iterator__ex2g4s = tmp0.iterator_jk1svi_k$();
    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
      var element = _iterator__ex2g4s.next_20eer_k$();
      if (equals(element.get_value_j01efc_k$(), value)) {
        tmp$ret$0 = true;
        break $l$block_0;
      }
    }
    tmp$ret$0 = false;
  }
  return tmp$ret$0;
};
protoOf(AbstractMap).containsEntry_50dpfo_k$ = function (entry) {
  if (!(!(entry == null) ? isInterface(entry, Entry) : false))
    return false;
  var key = entry.get_key_18j28a_k$();
  var value = entry.get_value_j01efc_k$();
  // Inline function 'kotlin.collections.get' call
  var ourValue = (isInterface(this, KtMap) ? this : THROW_CCE()).get_wei43m_k$(key);
  if (!equals(value, ourValue)) {
    return false;
  }
  var tmp;
  if (ourValue == null) {
    // Inline function 'kotlin.collections.containsKey' call
    tmp = !(isInterface(this, KtMap) ? this : THROW_CCE()).containsKey_aw81wo_k$(key);
  } else {
    tmp = false;
  }
  if (tmp) {
    return false;
  }
  return true;
};
protoOf(AbstractMap).equals = function (other) {
  if (other === this)
    return true;
  if (!(!(other == null) ? isInterface(other, KtMap) : false))
    return false;
  if (!(this.get_size_woubt6_k$() === other.get_size_woubt6_k$()))
    return false;
  var tmp0 = other.get_entries_p20ztl_k$();
  var tmp$ret$0;
  $l$block_0: {
    // Inline function 'kotlin.collections.all' call
    var tmp;
    if (isInterface(tmp0, Collection)) {
      tmp = tmp0.isEmpty_y1axqb_k$();
    } else {
      tmp = false;
    }
    if (tmp) {
      tmp$ret$0 = true;
      break $l$block_0;
    }
    var _iterator__ex2g4s = tmp0.iterator_jk1svi_k$();
    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
      var element = _iterator__ex2g4s.next_20eer_k$();
      if (!this.containsEntry_50dpfo_k$(element)) {
        tmp$ret$0 = false;
        break $l$block_0;
      }
    }
    tmp$ret$0 = true;
  }
  return tmp$ret$0;
};
protoOf(AbstractMap).get_wei43m_k$ = function (key) {
  var tmp0_safe_receiver = implFindEntry(this, key);
  return tmp0_safe_receiver == null ? null : tmp0_safe_receiver.get_value_j01efc_k$();
};
protoOf(AbstractMap).hashCode = function () {
  return hashCode_0(this.get_entries_p20ztl_k$());
};
protoOf(AbstractMap).isEmpty_y1axqb_k$ = function () {
  return this.get_size_woubt6_k$() === 0;
};
protoOf(AbstractMap).get_size_woubt6_k$ = function () {
  return this.get_entries_p20ztl_k$().get_size_woubt6_k$();
};
protoOf(AbstractMap).toString = function () {
  var tmp = this.get_entries_p20ztl_k$();
  return joinToString_0(tmp, ', ', '{', '}', VOID, VOID, AbstractMap$toString$lambda(this));
};
function Companion_5() {
}
protoOf(Companion_5).unorderedHashCode_8c2ypq_k$ = function (c) {
  var hashCode = 0;
  var _iterator__ex2g4s = c.iterator_jk1svi_k$();
  while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
    var element = _iterator__ex2g4s.next_20eer_k$();
    var tmp = hashCode;
    var tmp1_elvis_lhs = element == null ? null : hashCode_0(element);
    hashCode = tmp + (tmp1_elvis_lhs == null ? 0 : tmp1_elvis_lhs) | 0;
  }
  return hashCode;
};
protoOf(Companion_5).setEquals_mjzluv_k$ = function (c, other) {
  if (!(c.get_size_woubt6_k$() === other.get_size_woubt6_k$()))
    return false;
  return c.containsAll_bwkf3g_k$(other);
};
var Companion_instance_5;
function Companion_getInstance_5() {
  return Companion_instance_5;
}
function collectionToArrayCommonImpl(collection) {
  if (collection.isEmpty_y1axqb_k$()) {
    // Inline function 'kotlin.emptyArray' call
    return [];
  }
  // Inline function 'kotlin.arrayOfNulls' call
  var size = collection.get_size_woubt6_k$();
  var destination = Array(size);
  var iterator = collection.iterator_jk1svi_k$();
  var index = 0;
  while (iterator.hasNext_bitz1p_k$()) {
    var _unary__edvuaz = index;
    index = _unary__edvuaz + 1 | 0;
    destination[_unary__edvuaz] = iterator.next_20eer_k$();
  }
  return destination;
}
function listOf_0(elements) {
  return elements.length > 0 ? asList(elements) : emptyList();
}
function emptyList() {
  return EmptyList_getInstance();
}
function EmptyList() {
  EmptyList_instance = this;
  this.serialVersionUID_1 = new Long(-1478467534, -1720727600);
}
protoOf(EmptyList).equals = function (other) {
  var tmp;
  if (!(other == null) ? isInterface(other, KtList) : false) {
    tmp = other.isEmpty_y1axqb_k$();
  } else {
    tmp = false;
  }
  return tmp;
};
protoOf(EmptyList).hashCode = function () {
  return 1;
};
protoOf(EmptyList).toString = function () {
  return '[]';
};
protoOf(EmptyList).get_size_woubt6_k$ = function () {
  return 0;
};
protoOf(EmptyList).isEmpty_y1axqb_k$ = function () {
  return true;
};
protoOf(EmptyList).contains_a7ux40_k$ = function (element) {
  return false;
};
protoOf(EmptyList).contains_aljjnj_k$ = function (element) {
  if (!false)
    return false;
  var tmp;
  if (false) {
    tmp = element;
  } else {
    tmp = THROW_CCE();
  }
  return this.contains_a7ux40_k$(tmp);
};
protoOf(EmptyList).get_c1px32_k$ = function (index) {
  throw IndexOutOfBoundsException_init_$Create$_0("Empty list doesn't contain element at index " + index + '.');
};
protoOf(EmptyList).indexOf_31ms1i_k$ = function (element) {
  return -1;
};
protoOf(EmptyList).indexOf_si1fv9_k$ = function (element) {
  if (!false)
    return -1;
  var tmp;
  if (false) {
    tmp = element;
  } else {
    tmp = THROW_CCE();
  }
  return this.indexOf_31ms1i_k$(tmp);
};
protoOf(EmptyList).iterator_jk1svi_k$ = function () {
  return EmptyIterator_instance;
};
var EmptyList_instance;
function EmptyList_getInstance() {
  if (EmptyList_instance == null)
    new EmptyList();
  return EmptyList_instance;
}
function EmptyIterator() {
}
protoOf(EmptyIterator).hasNext_bitz1p_k$ = function () {
  return false;
};
protoOf(EmptyIterator).next_20eer_k$ = function () {
  throw NoSuchElementException_init_$Create$();
};
var EmptyIterator_instance;
function EmptyIterator_getInstance() {
  return EmptyIterator_instance;
}
function get_lastIndex(_this__u8e3s4) {
  return _this__u8e3s4.get_size_woubt6_k$() - 1 | 0;
}
function optimizeReadOnlyList(_this__u8e3s4) {
  switch (_this__u8e3s4.get_size_woubt6_k$()) {
    case 0:
      return emptyList();
    case 1:
      return listOf(_this__u8e3s4.get_c1px32_k$(0));
    default:
      return _this__u8e3s4;
  }
}
function throwIndexOverflow() {
  throw ArithmeticException_init_$Create$_0('Index overflow has happened.');
}
function throwCountOverflow() {
  throw ArithmeticException_init_$Create$_0('Count overflow has happened.');
}
function IndexedValue(index, value) {
  this.index_1 = index;
  this.value_1 = value;
}
protoOf(IndexedValue).toString = function () {
  return 'IndexedValue(index=' + this.index_1 + ', value=' + toString_0(this.value_1) + ')';
};
protoOf(IndexedValue).hashCode = function () {
  var result = this.index_1;
  result = imul_0(result, 31) + (this.value_1 == null ? 0 : hashCode_0(this.value_1)) | 0;
  return result;
};
protoOf(IndexedValue).equals = function (other) {
  if (this === other)
    return true;
  if (!(other instanceof IndexedValue))
    return false;
  if (!(this.index_1 === other.index_1))
    return false;
  if (!equals(this.value_1, other.value_1))
    return false;
  return true;
};
function collectionSizeOrDefault(_this__u8e3s4, default_0) {
  var tmp;
  if (isInterface(_this__u8e3s4, Collection)) {
    tmp = _this__u8e3s4.get_size_woubt6_k$();
  } else {
    tmp = default_0;
  }
  return tmp;
}
function IndexingIterable(iteratorFactory) {
  this.iteratorFactory_1 = iteratorFactory;
}
protoOf(IndexingIterable).iterator_jk1svi_k$ = function () {
  return new IndexingIterator(this.iteratorFactory_1());
};
function IndexingIterator(iterator) {
  this.iterator_1 = iterator;
  this.index_1 = 0;
}
protoOf(IndexingIterator).hasNext_bitz1p_k$ = function () {
  return this.iterator_1.hasNext_bitz1p_k$();
};
protoOf(IndexingIterator).next_20eer_k$ = function () {
  var _unary__edvuaz = this.index_1;
  this.index_1 = _unary__edvuaz + 1 | 0;
  return new IndexedValue(checkIndexOverflow(_unary__edvuaz), this.iterator_1.next_20eer_k$());
};
function getOrImplicitDefault(_this__u8e3s4, key) {
  if (isInterface(_this__u8e3s4, MapWithDefault))
    return _this__u8e3s4.getOrImplicitDefault_figf1n_k$(key);
  var tmp$ret$0;
  $l$block_0: {
    // Inline function 'kotlin.collections.getOrElseNullable' call
    var value = _this__u8e3s4.get_wei43m_k$(key);
    if (value == null && !_this__u8e3s4.containsKey_aw81wo_k$(key)) {
      throw NoSuchElementException_init_$Create$_0('Key ' + toString_0(key) + ' is missing in the map.');
    } else {
      tmp$ret$0 = value;
      break $l$block_0;
    }
  }
  return tmp$ret$0;
}
function MapWithDefault() {
}
function mapOf_0(pairs) {
  return pairs.length > 0 ? toMap(pairs, LinkedHashMap_init_$Create$_0(mapCapacity(pairs.length))) : emptyMap();
}
function getValue(_this__u8e3s4, key) {
  return getOrImplicitDefault(_this__u8e3s4, key);
}
function toMap(_this__u8e3s4, destination) {
  // Inline function 'kotlin.apply' call
  putAll(destination, _this__u8e3s4);
  return destination;
}
function emptyMap() {
  var tmp = EmptyMap_getInstance();
  return isInterface(tmp, KtMap) ? tmp : THROW_CCE();
}
function putAll(_this__u8e3s4, pairs) {
  var inductionVariable = 0;
  var last = pairs.length;
  while (inductionVariable < last) {
    var _destruct__k2r9zo = pairs[inductionVariable];
    inductionVariable = inductionVariable + 1 | 0;
    var key = _destruct__k2r9zo.component1_7eebsc_k$();
    var value = _destruct__k2r9zo.component2_7eebsb_k$();
    _this__u8e3s4.put_4fpzoq_k$(key, value);
  }
}
function EmptyMap() {
  EmptyMap_instance = this;
  this.serialVersionUID_1 = new Long(-888910638, 1920087921);
}
protoOf(EmptyMap).equals = function (other) {
  var tmp;
  if (!(other == null) ? isInterface(other, KtMap) : false) {
    tmp = other.isEmpty_y1axqb_k$();
  } else {
    tmp = false;
  }
  return tmp;
};
protoOf(EmptyMap).hashCode = function () {
  return 0;
};
protoOf(EmptyMap).toString = function () {
  return '{}';
};
protoOf(EmptyMap).get_size_woubt6_k$ = function () {
  return 0;
};
protoOf(EmptyMap).isEmpty_y1axqb_k$ = function () {
  return true;
};
protoOf(EmptyMap).containsKey_v2r3nj_k$ = function (key) {
  return false;
};
protoOf(EmptyMap).containsKey_aw81wo_k$ = function (key) {
  if (!true)
    return false;
  return this.containsKey_v2r3nj_k$(key);
};
protoOf(EmptyMap).get_eccq09_k$ = function (key) {
  return null;
};
protoOf(EmptyMap).get_wei43m_k$ = function (key) {
  if (!true)
    return null;
  return this.get_eccq09_k$(key);
};
protoOf(EmptyMap).get_entries_p20ztl_k$ = function () {
  return EmptySet_getInstance();
};
var EmptyMap_instance;
function EmptyMap_getInstance() {
  if (EmptyMap_instance == null)
    new EmptyMap();
  return EmptyMap_instance;
}
function hashMapOf(pairs) {
  // Inline function 'kotlin.apply' call
  var this_0 = HashMap_init_$Create$_0(mapCapacity(pairs.length));
  putAll(this_0, pairs);
  return this_0;
}
function removeAll(_this__u8e3s4, predicate) {
  return filterInPlace(_this__u8e3s4, predicate, true);
}
function addAll(_this__u8e3s4, elements) {
  if (isInterface(elements, Collection))
    return _this__u8e3s4.addAll_h3ej1q_k$(elements);
  else {
    var result = false;
    var _iterator__ex2g4s = elements.iterator_jk1svi_k$();
    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
      var item = _iterator__ex2g4s.next_20eer_k$();
      if (_this__u8e3s4.add_utx5q5_k$(item))
        result = true;
    }
    return result;
  }
}
function filterInPlace(_this__u8e3s4, predicate, predicateResultToRemove) {
  if (!isInterface(_this__u8e3s4, RandomAccess)) {
    return filterInPlace_0(isInterface(_this__u8e3s4, MutableIterable) ? _this__u8e3s4 : THROW_CCE(), predicate, predicateResultToRemove);
  }
  var writeIndex = 0;
  var inductionVariable = 0;
  var last = get_lastIndex(_this__u8e3s4);
  if (inductionVariable <= last)
    $l$loop: do {
      var readIndex = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var element = _this__u8e3s4.get_c1px32_k$(readIndex);
      if (predicate(element) === predicateResultToRemove)
        continue $l$loop;
      if (!(writeIndex === readIndex)) {
        _this__u8e3s4.set_82063s_k$(writeIndex, element);
      }
      writeIndex = writeIndex + 1 | 0;
    }
     while (!(readIndex === last));
  if (writeIndex < _this__u8e3s4.get_size_woubt6_k$()) {
    var inductionVariable_0 = get_lastIndex(_this__u8e3s4);
    var last_0 = writeIndex;
    if (last_0 <= inductionVariable_0)
      do {
        var removeIndex = inductionVariable_0;
        inductionVariable_0 = inductionVariable_0 + -1 | 0;
        _this__u8e3s4.removeAt_6niowx_k$(removeIndex);
      }
       while (!(removeIndex === last_0));
    return true;
  } else {
    return false;
  }
}
function filterInPlace_0(_this__u8e3s4, predicate, predicateResultToRemove) {
  var result = false;
  // Inline function 'kotlin.with' call
  var $this$with = _this__u8e3s4.iterator_jk1svi_k$();
  while ($this$with.hasNext_bitz1p_k$())
    if (predicate($this$with.next_20eer_k$()) === predicateResultToRemove) {
      $this$with.remove_ldkf9o_k$();
      result = true;
    }
  return result;
}
function IntIterator() {
}
protoOf(IntIterator).next_20eer_k$ = function () {
  return this.nextInt_ujorgc_k$();
};
function EmptySet() {
  EmptySet_instance = this;
  this.serialVersionUID_1 = new Long(1993859828, 793161749);
}
protoOf(EmptySet).equals = function (other) {
  var tmp;
  if (!(other == null) ? isInterface(other, KtSet) : false) {
    tmp = other.isEmpty_y1axqb_k$();
  } else {
    tmp = false;
  }
  return tmp;
};
protoOf(EmptySet).hashCode = function () {
  return 0;
};
protoOf(EmptySet).toString = function () {
  return '[]';
};
protoOf(EmptySet).get_size_woubt6_k$ = function () {
  return 0;
};
protoOf(EmptySet).isEmpty_y1axqb_k$ = function () {
  return true;
};
protoOf(EmptySet).containsAll_4yme17_k$ = function (elements) {
  return elements.isEmpty_y1axqb_k$();
};
protoOf(EmptySet).containsAll_bwkf3g_k$ = function (elements) {
  return this.containsAll_4yme17_k$(elements);
};
protoOf(EmptySet).iterator_jk1svi_k$ = function () {
  return EmptyIterator_instance;
};
var EmptySet_instance;
function EmptySet_getInstance() {
  if (EmptySet_instance == null)
    new EmptySet();
  return EmptySet_instance;
}
function getProgressionLastElement(start, end, step) {
  var tmp;
  if (step > 0) {
    tmp = start >= end ? end : end - differenceModulo(end, start, step) | 0;
  } else if (step < 0) {
    tmp = start <= end ? end : end + differenceModulo(start, end, -step | 0) | 0;
  } else {
    throw IllegalArgumentException_init_$Create$_0('Step is zero.');
  }
  return tmp;
}
function differenceModulo(a, b, c) {
  return mod(mod(a, c) - mod(b, c) | 0, c);
}
function mod(a, b) {
  var mod = a % b | 0;
  return mod >= 0 ? mod : mod + b | 0;
}
function Default() {
  Default_instance = this;
  Random.call(this);
  this.defaultRandom_1 = defaultPlatformRandom();
}
protoOf(Default).nextBits_kty4bl_k$ = function (bitCount) {
  return this.defaultRandom_1.nextBits_kty4bl_k$(bitCount);
};
protoOf(Default).nextInt_ujorgc_k$ = function () {
  return this.defaultRandom_1.nextInt_ujorgc_k$();
};
protoOf(Default).nextInt_kn2qxo_k$ = function (until) {
  return this.defaultRandom_1.nextInt_kn2qxo_k$(until);
};
protoOf(Default).nextInt_ak696k_k$ = function (from, until) {
  return this.defaultRandom_1.nextInt_ak696k_k$(from, until);
};
protoOf(Default).nextBoolean_nfdk1h_k$ = function () {
  return this.defaultRandom_1.nextBoolean_nfdk1h_k$();
};
protoOf(Default).nextDouble_s2xvfg_k$ = function () {
  return this.defaultRandom_1.nextDouble_s2xvfg_k$();
};
var Default_instance;
function Default_getInstance() {
  if (Default_instance == null)
    new Default();
  return Default_instance;
}
function Random() {
  Default_getInstance();
}
protoOf(Random).nextInt_ujorgc_k$ = function () {
  return this.nextBits_kty4bl_k$(32);
};
protoOf(Random).nextInt_kn2qxo_k$ = function (until) {
  return this.nextInt_ak696k_k$(0, until);
};
protoOf(Random).nextInt_ak696k_k$ = function (from, until) {
  checkRangeBounds(from, until);
  var n = until - from | 0;
  if (n > 0 || n === -2147483648) {
    var tmp;
    if ((n & (-n | 0)) === n) {
      var bitCount = fastLog2(n);
      tmp = this.nextBits_kty4bl_k$(bitCount);
    } else {
      var v;
      do {
        var bits = this.nextInt_ujorgc_k$() >>> 1 | 0;
        v = bits % n | 0;
      }
       while (((bits - v | 0) + (n - 1 | 0) | 0) < 0);
      tmp = v;
    }
    var rnd = tmp;
    return from + rnd | 0;
  } else {
    while (true) {
      var rnd_0 = this.nextInt_ujorgc_k$();
      if (from <= rnd_0 ? rnd_0 < until : false)
        return rnd_0;
    }
  }
};
protoOf(Random).nextBoolean_nfdk1h_k$ = function () {
  return !(this.nextBits_kty4bl_k$(1) === 0);
};
protoOf(Random).nextDouble_s2xvfg_k$ = function () {
  return doubleFromParts(this.nextBits_kty4bl_k$(26), this.nextBits_kty4bl_k$(27));
};
function Random_0(seed) {
  return XorWowRandom_init_$Create$(seed, seed >> 31);
}
function checkRangeBounds(from, until) {
  // Inline function 'kotlin.require' call
  if (!(until > from)) {
    var message = boundsErrorMessage(from, until);
    throw IllegalArgumentException_init_$Create$_0(toString_1(message));
  }
  return Unit_instance;
}
function fastLog2(value) {
  // Inline function 'kotlin.countLeadingZeroBits' call
  return 31 - clz32(value) | 0;
}
function boundsErrorMessage(from, until) {
  return 'Random range is empty: [' + toString_1(from) + ', ' + toString_1(until) + ').';
}
function takeUpperBits(_this__u8e3s4, bitCount) {
  return (_this__u8e3s4 >>> (32 - bitCount | 0) | 0) & (-bitCount | 0) >> 31;
}
function XorWowRandom_init_$Init$(seed1, seed2, $this) {
  XorWowRandom.call($this, seed1, seed2, 0, 0, ~seed1, seed1 << 10 ^ (seed2 >>> 4 | 0));
  return $this;
}
function XorWowRandom_init_$Create$(seed1, seed2) {
  return XorWowRandom_init_$Init$(seed1, seed2, objectCreate(protoOf(XorWowRandom)));
}
function checkInvariants($this) {
  // Inline function 'kotlin.require' call
  if (!!(($this.x_1 | $this.y_1 | $this.z_1 | $this.w_1 | $this.v_1) === 0)) {
    var message = 'Initial state must have at least one non-zero element.';
    throw IllegalArgumentException_init_$Create$_0(toString_1(message));
  }
}
function Companion_6() {
  Companion_instance_6 = this;
  this.serialVersionUID_1 = new Long(0, 0);
}
var Companion_instance_6;
function Companion_getInstance_6() {
  if (Companion_instance_6 == null)
    new Companion_6();
  return Companion_instance_6;
}
function XorWowRandom(x, y, z, w, v, addend) {
  Companion_getInstance_6();
  Random.call(this);
  this.x_1 = x;
  this.y_1 = y;
  this.z_1 = z;
  this.w_1 = w;
  this.v_1 = v;
  this.addend_1 = addend;
  checkInvariants(this);
  // Inline function 'kotlin.repeat' call
  var inductionVariable = 0;
  if (inductionVariable < 64)
    do {
      var index = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      this.nextInt_ujorgc_k$();
    }
     while (inductionVariable < 64);
}
protoOf(XorWowRandom).nextInt_ujorgc_k$ = function () {
  var t = this.x_1;
  t = t ^ (t >>> 2 | 0);
  this.x_1 = this.y_1;
  this.y_1 = this.z_1;
  this.z_1 = this.w_1;
  var v0 = this.v_1;
  this.w_1 = v0;
  t = t ^ t << 1 ^ v0 ^ v0 << 4;
  this.v_1 = t;
  this.addend_1 = this.addend_1 + 362437 | 0;
  return t + this.addend_1 | 0;
};
protoOf(XorWowRandom).nextBits_kty4bl_k$ = function (bitCount) {
  return takeUpperBits(this.nextInt_ujorgc_k$(), bitCount);
};
function Companion_7() {
  Companion_instance_7 = this;
  this.EMPTY_1 = new IntRange(1, 0);
}
var Companion_instance_7;
function Companion_getInstance_7() {
  if (Companion_instance_7 == null)
    new Companion_7();
  return Companion_instance_7;
}
function IntRange(start, endInclusive) {
  Companion_getInstance_7();
  IntProgression.call(this, start, endInclusive, 1);
}
protoOf(IntRange).get_start_iypx6h_k$ = function () {
  return this.first_1;
};
protoOf(IntRange).get_endInclusive_r07xpi_k$ = function () {
  return this.last_1;
};
protoOf(IntRange).isEmpty_y1axqb_k$ = function () {
  return this.first_1 > this.last_1;
};
protoOf(IntRange).equals = function (other) {
  var tmp;
  if (other instanceof IntRange) {
    tmp = this.isEmpty_y1axqb_k$() && other.isEmpty_y1axqb_k$() || (this.first_1 === other.first_1 && this.last_1 === other.last_1);
  } else {
    tmp = false;
  }
  return tmp;
};
protoOf(IntRange).hashCode = function () {
  return this.isEmpty_y1axqb_k$() ? -1 : imul_0(31, this.first_1) + this.last_1 | 0;
};
protoOf(IntRange).toString = function () {
  return '' + this.first_1 + '..' + this.last_1;
};
function IntProgressionIterator(first, last, step) {
  IntIterator.call(this);
  this.step_1 = step;
  this.finalElement_1 = last;
  this.hasNext_1 = this.step_1 > 0 ? first <= last : first >= last;
  this.next_1 = this.hasNext_1 ? first : this.finalElement_1;
}
protoOf(IntProgressionIterator).hasNext_bitz1p_k$ = function () {
  return this.hasNext_1;
};
protoOf(IntProgressionIterator).nextInt_ujorgc_k$ = function () {
  var value = this.next_1;
  if (value === this.finalElement_1) {
    if (!this.hasNext_1)
      throw NoSuchElementException_init_$Create$();
    this.hasNext_1 = false;
  } else {
    this.next_1 = this.next_1 + this.step_1 | 0;
  }
  return value;
};
function Companion_8() {
}
protoOf(Companion_8).fromClosedRange_y6bqsv_k$ = function (rangeStart, rangeEnd, step) {
  return new IntProgression(rangeStart, rangeEnd, step);
};
var Companion_instance_8;
function Companion_getInstance_8() {
  return Companion_instance_8;
}
function IntProgression(start, endInclusive, step) {
  if (step === 0)
    throw IllegalArgumentException_init_$Create$_0('Step must be non-zero.');
  if (step === -2147483648)
    throw IllegalArgumentException_init_$Create$_0('Step must be greater than Int.MIN_VALUE to avoid overflow on negation.');
  this.first_1 = start;
  this.last_1 = getProgressionLastElement(start, endInclusive, step);
  this.step_1 = step;
}
protoOf(IntProgression).iterator_jk1svi_k$ = function () {
  return new IntProgressionIterator(this.first_1, this.last_1, this.step_1);
};
protoOf(IntProgression).isEmpty_y1axqb_k$ = function () {
  return this.step_1 > 0 ? this.first_1 > this.last_1 : this.first_1 < this.last_1;
};
protoOf(IntProgression).equals = function (other) {
  var tmp;
  if (other instanceof IntProgression) {
    tmp = this.isEmpty_y1axqb_k$() && other.isEmpty_y1axqb_k$() || (this.first_1 === other.first_1 && this.last_1 === other.last_1 && this.step_1 === other.step_1);
  } else {
    tmp = false;
  }
  return tmp;
};
protoOf(IntProgression).hashCode = function () {
  return this.isEmpty_y1axqb_k$() ? -1 : imul_0(31, imul_0(31, this.first_1) + this.last_1 | 0) + this.step_1 | 0;
};
protoOf(IntProgression).toString = function () {
  return this.step_1 > 0 ? '' + this.first_1 + '..' + this.last_1 + ' step ' + this.step_1 : '' + this.first_1 + ' downTo ' + this.last_1 + ' step ' + (-this.step_1 | 0);
};
function checkStepIsPositive(isPositive, step) {
  if (!isPositive)
    throw IllegalArgumentException_init_$Create$_0('Step must be positive, was: ' + toString_1(step) + '.');
}
function appendElement(_this__u8e3s4, element, transform) {
  if (!(transform == null))
    _this__u8e3s4.append_jgojdo_k$(transform(element));
  else {
    if (element == null ? true : isCharSequence(element))
      _this__u8e3s4.append_jgojdo_k$(element);
    else {
      if (element instanceof Char)
        _this__u8e3s4.append_t84oo1_k$(element.value_1);
      else {
        _this__u8e3s4.append_jgojdo_k$(toString_1(element));
      }
    }
  }
}
function equals_0(_this__u8e3s4, other, ignoreCase) {
  ignoreCase = ignoreCase === VOID ? false : ignoreCase;
  if (_this__u8e3s4 === other)
    return true;
  if (!ignoreCase)
    return false;
  var thisUpper = uppercaseChar(_this__u8e3s4);
  var otherUpper = uppercaseChar(other);
  var tmp;
  if (thisUpper === otherUpper) {
    tmp = true;
  } else {
    // Inline function 'kotlin.text.lowercaseChar' call
    // Inline function 'kotlin.text.lowercase' call
    // Inline function 'kotlin.js.asDynamic' call
    // Inline function 'kotlin.js.unsafeCast' call
    var tmp$ret$1 = toString(thisUpper).toLowerCase();
    var tmp_0 = charCodeAt(tmp$ret$1, 0);
    // Inline function 'kotlin.text.lowercaseChar' call
    // Inline function 'kotlin.text.lowercase' call
    // Inline function 'kotlin.js.asDynamic' call
    // Inline function 'kotlin.js.unsafeCast' call
    var tmp$ret$5 = toString(otherUpper).toLowerCase();
    tmp = tmp_0 === charCodeAt(tmp$ret$5, 0);
  }
  return tmp;
}
function toIntOrNull(_this__u8e3s4) {
  return toIntOrNull_0(_this__u8e3s4, 10);
}
function toLongOrNull(_this__u8e3s4) {
  return toLongOrNull_0(_this__u8e3s4, 10);
}
function numberFormatError(input) {
  throw NumberFormatException_init_$Create$_0("Invalid number format: '" + input + "'");
}
function toIntOrNull_0(_this__u8e3s4, radix) {
  checkRadix(radix);
  var length = _this__u8e3s4.length;
  if (length === 0)
    return null;
  var start;
  var isNegative;
  var limit;
  var firstChar = charCodeAt(_this__u8e3s4, 0);
  if (Char__compareTo_impl_ypi4mb(firstChar, _Char___init__impl__6a9atx(48)) < 0) {
    if (length === 1)
      return null;
    start = 1;
    if (firstChar === _Char___init__impl__6a9atx(45)) {
      isNegative = true;
      limit = -2147483648;
    } else if (firstChar === _Char___init__impl__6a9atx(43)) {
      isNegative = false;
      limit = -2147483647;
    } else
      return null;
  } else {
    start = 0;
    isNegative = false;
    limit = -2147483647;
  }
  var limitForMaxRadix = -59652323;
  var limitBeforeMul = limitForMaxRadix;
  var result = 0;
  var inductionVariable = start;
  if (inductionVariable < length)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var digit = digitOf(charCodeAt(_this__u8e3s4, i), radix);
      if (digit < 0)
        return null;
      if (result < limitBeforeMul) {
        if (limitBeforeMul === limitForMaxRadix) {
          limitBeforeMul = limit / radix | 0;
          if (result < limitBeforeMul) {
            return null;
          }
        } else {
          return null;
        }
      }
      result = imul_0(result, radix);
      if (result < (limit + digit | 0))
        return null;
      result = result - digit | 0;
    }
     while (inductionVariable < length);
  return isNegative ? result : -result | 0;
}
function toLongOrNull_0(_this__u8e3s4, radix) {
  checkRadix(radix);
  var length = _this__u8e3s4.length;
  if (length === 0)
    return null;
  var start;
  var isNegative;
  var limit;
  var firstChar = charCodeAt(_this__u8e3s4, 0);
  if (Char__compareTo_impl_ypi4mb(firstChar, _Char___init__impl__6a9atx(48)) < 0) {
    if (length === 1)
      return null;
    start = 1;
    if (firstChar === _Char___init__impl__6a9atx(45)) {
      isNegative = true;
      limit = new Long(0, -2147483648);
    } else if (firstChar === _Char___init__impl__6a9atx(43)) {
      isNegative = false;
      limit = new Long(1, -2147483648);
    } else
      return null;
  } else {
    start = 0;
    isNegative = false;
    limit = new Long(1, -2147483648);
  }
  // Inline function 'kotlin.Long.div' call
  var this_0 = new Long(1, -2147483648);
  var limitForMaxRadix = divide(this_0, fromInt(36));
  var limitBeforeMul = limitForMaxRadix;
  var result = new Long(0, 0);
  var inductionVariable = start;
  if (inductionVariable < length)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var digit = digitOf(charCodeAt(_this__u8e3s4, i), radix);
      if (digit < 0)
        return null;
      if (compare(result, limitBeforeMul) < 0) {
        if (equalsLong(limitBeforeMul, limitForMaxRadix)) {
          // Inline function 'kotlin.Long.div' call
          var this_1 = limit;
          limitBeforeMul = divide(this_1, fromInt(radix));
          if (compare(result, limitBeforeMul) < 0) {
            return null;
          }
        } else {
          return null;
        }
      }
      // Inline function 'kotlin.Long.times' call
      var this_2 = result;
      result = multiply(this_2, fromInt(radix));
      var tmp = result;
      // Inline function 'kotlin.Long.plus' call
      var this_3 = limit;
      var tmp$ret$3 = add(this_3, fromInt(digit));
      if (compare(tmp, tmp$ret$3) < 0)
        return null;
      // Inline function 'kotlin.Long.minus' call
      var this_4 = result;
      result = subtract(this_4, fromInt(digit));
    }
     while (inductionVariable < length);
  return isNegative ? result : negate(result);
}
function padStart(_this__u8e3s4, length, padChar) {
  padChar = padChar === VOID ? _Char___init__impl__6a9atx(32) : padChar;
  return toString_1(padStart_0(isCharSequence(_this__u8e3s4) ? _this__u8e3s4 : THROW_CCE(), length, padChar));
}
function substringAfter(_this__u8e3s4, delimiter, missingDelimiterValue) {
  missingDelimiterValue = missingDelimiterValue === VOID ? _this__u8e3s4 : missingDelimiterValue;
  var index = indexOf_0(_this__u8e3s4, delimiter);
  return index === -1 ? missingDelimiterValue : substring(_this__u8e3s4, index + 1 | 0, _this__u8e3s4.length);
}
function split(_this__u8e3s4, delimiters, ignoreCase, limit) {
  ignoreCase = ignoreCase === VOID ? false : ignoreCase;
  limit = limit === VOID ? 0 : limit;
  if (delimiters.length === 1) {
    return split_0(_this__u8e3s4, toString(delimiters[0]), ignoreCase, limit);
  }
  // Inline function 'kotlin.collections.map' call
  var this_0 = asIterable(rangesDelimitedBy(_this__u8e3s4, delimiters, VOID, ignoreCase, limit));
  // Inline function 'kotlin.collections.mapTo' call
  var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
  var _iterator__ex2g4s = this_0.iterator_jk1svi_k$();
  while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
    var item = _iterator__ex2g4s.next_20eer_k$();
    var tmp$ret$2 = substring_0(_this__u8e3s4, item);
    destination.add_utx5q5_k$(tmp$ret$2);
  }
  return destination;
}
function substringBefore(_this__u8e3s4, delimiter, missingDelimiterValue) {
  missingDelimiterValue = missingDelimiterValue === VOID ? _this__u8e3s4 : missingDelimiterValue;
  var index = indexOf_0(_this__u8e3s4, delimiter);
  return index === -1 ? missingDelimiterValue : substring(_this__u8e3s4, 0, index);
}
function padStart_0(_this__u8e3s4, length, padChar) {
  padChar = padChar === VOID ? _Char___init__impl__6a9atx(32) : padChar;
  if (length < 0)
    throw IllegalArgumentException_init_$Create$_0('Desired length ' + length + ' is less than zero.');
  if (length <= charSequenceLength(_this__u8e3s4))
    return charSequenceSubSequence(_this__u8e3s4, 0, charSequenceLength(_this__u8e3s4));
  var sb = StringBuilder_init_$Create$(length);
  var inductionVariable = 1;
  var last = length - charSequenceLength(_this__u8e3s4) | 0;
  if (inductionVariable <= last)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      sb.append_t84oo1_k$(padChar);
    }
     while (!(i === last));
  sb.append_jgojdo_k$(_this__u8e3s4);
  return sb;
}
function indexOf_0(_this__u8e3s4, char, startIndex, ignoreCase) {
  startIndex = startIndex === VOID ? 0 : startIndex;
  ignoreCase = ignoreCase === VOID ? false : ignoreCase;
  var tmp;
  var tmp_0;
  if (ignoreCase) {
    tmp_0 = true;
  } else {
    tmp_0 = !(typeof _this__u8e3s4 === 'string');
  }
  if (tmp_0) {
    // Inline function 'kotlin.charArrayOf' call
    var tmp$ret$0 = charArrayOf([char]);
    tmp = indexOfAny(_this__u8e3s4, tmp$ret$0, startIndex, ignoreCase);
  } else {
    // Inline function 'kotlin.text.nativeIndexOf' call
    // Inline function 'kotlin.text.nativeIndexOf' call
    var str = toString(char);
    // Inline function 'kotlin.js.asDynamic' call
    tmp = _this__u8e3s4.indexOf(str, startIndex);
  }
  return tmp;
}
function split_0(_this__u8e3s4, delimiter, ignoreCase, limit) {
  requireNonNegativeLimit(limit);
  var currentOffset = 0;
  var nextIndex = indexOf_1(_this__u8e3s4, delimiter, currentOffset, ignoreCase);
  if (nextIndex === -1 || limit === 1) {
    return listOf(toString_1(_this__u8e3s4));
  }
  var isLimited = limit > 0;
  var result = ArrayList_init_$Create$_0(isLimited ? coerceAtMost_0(limit, 10) : 10);
  $l$loop: do {
    var tmp2 = currentOffset;
    // Inline function 'kotlin.text.substring' call
    var endIndex = nextIndex;
    var tmp$ret$0 = toString_1(charSequenceSubSequence(_this__u8e3s4, tmp2, endIndex));
    result.add_utx5q5_k$(tmp$ret$0);
    currentOffset = nextIndex + delimiter.length | 0;
    if (isLimited && result.get_size_woubt6_k$() === (limit - 1 | 0))
      break $l$loop;
    nextIndex = indexOf_1(_this__u8e3s4, delimiter, currentOffset, ignoreCase);
  }
   while (!(nextIndex === -1));
  var tmp2_0 = currentOffset;
  // Inline function 'kotlin.text.substring' call
  var endIndex_0 = charSequenceLength(_this__u8e3s4);
  var tmp$ret$1 = toString_1(charSequenceSubSequence(_this__u8e3s4, tmp2_0, endIndex_0));
  result.add_utx5q5_k$(tmp$ret$1);
  return result;
}
function rangesDelimitedBy(_this__u8e3s4, delimiters, startIndex, ignoreCase, limit) {
  startIndex = startIndex === VOID ? 0 : startIndex;
  ignoreCase = ignoreCase === VOID ? false : ignoreCase;
  limit = limit === VOID ? 0 : limit;
  requireNonNegativeLimit(limit);
  return new DelimitedRangesSequence(_this__u8e3s4, startIndex, limit, rangesDelimitedBy$lambda(delimiters, ignoreCase));
}
function substring_0(_this__u8e3s4, range) {
  return toString_1(charSequenceSubSequence(_this__u8e3s4, range.get_start_iypx6h_k$(), range.get_endInclusive_r07xpi_k$() + 1 | 0));
}
function indexOfAny(_this__u8e3s4, chars, startIndex, ignoreCase) {
  startIndex = startIndex === VOID ? 0 : startIndex;
  ignoreCase = ignoreCase === VOID ? false : ignoreCase;
  var tmp;
  if (!ignoreCase && chars.length === 1) {
    tmp = typeof _this__u8e3s4 === 'string';
  } else {
    tmp = false;
  }
  if (tmp) {
    var char = single(chars);
    // Inline function 'kotlin.text.nativeIndexOf' call
    // Inline function 'kotlin.text.nativeIndexOf' call
    var str = toString(char);
    // Inline function 'kotlin.js.asDynamic' call
    return _this__u8e3s4.indexOf(str, startIndex);
  }
  var inductionVariable = coerceAtLeast(startIndex, 0);
  var last = get_lastIndex_0(_this__u8e3s4);
  if (inductionVariable <= last)
    do {
      var index = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var charAtIndex = charSequenceGet(_this__u8e3s4, index);
      var tmp$ret$3;
      $l$block: {
        // Inline function 'kotlin.collections.any' call
        var inductionVariable_0 = 0;
        var last_0 = chars.length;
        while (inductionVariable_0 < last_0) {
          var element = chars[inductionVariable_0];
          inductionVariable_0 = inductionVariable_0 + 1 | 0;
          if (equals_0(element, charAtIndex, ignoreCase)) {
            tmp$ret$3 = true;
            break $l$block;
          }
        }
        tmp$ret$3 = false;
      }
      if (tmp$ret$3)
        return index;
    }
     while (!(index === last));
  return -1;
}
function requireNonNegativeLimit(limit) {
  // Inline function 'kotlin.require' call
  if (!(limit >= 0)) {
    var message = 'Limit must be non-negative, but was ' + limit;
    throw IllegalArgumentException_init_$Create$_0(toString_1(message));
  }
  return Unit_instance;
}
function indexOf_1(_this__u8e3s4, string, startIndex, ignoreCase) {
  startIndex = startIndex === VOID ? 0 : startIndex;
  ignoreCase = ignoreCase === VOID ? false : ignoreCase;
  var tmp;
  var tmp_0;
  if (ignoreCase) {
    tmp_0 = true;
  } else {
    tmp_0 = !(typeof _this__u8e3s4 === 'string');
  }
  if (tmp_0) {
    tmp = indexOf_2(_this__u8e3s4, string, startIndex, charSequenceLength(_this__u8e3s4), ignoreCase);
  } else {
    // Inline function 'kotlin.text.nativeIndexOf' call
    // Inline function 'kotlin.js.asDynamic' call
    tmp = _this__u8e3s4.indexOf(string, startIndex);
  }
  return tmp;
}
function calcNext($this) {
  if ($this.nextSearchIndex_1 < 0) {
    $this.nextState_1 = 0;
    $this.nextItem_1 = null;
  } else {
    var tmp;
    var tmp_0;
    if ($this.this$0__1.limit_1 > 0) {
      $this.counter_1 = $this.counter_1 + 1 | 0;
      tmp_0 = $this.counter_1 >= $this.this$0__1.limit_1;
    } else {
      tmp_0 = false;
    }
    if (tmp_0) {
      tmp = true;
    } else {
      tmp = $this.nextSearchIndex_1 > charSequenceLength($this.this$0__1.input_1);
    }
    if (tmp) {
      $this.nextItem_1 = numberRangeToNumber($this.currentStartIndex_1, get_lastIndex_0($this.this$0__1.input_1));
      $this.nextSearchIndex_1 = -1;
    } else {
      var match = $this.this$0__1.getNextMatch_1($this.this$0__1.input_1, $this.nextSearchIndex_1);
      if (match == null) {
        $this.nextItem_1 = numberRangeToNumber($this.currentStartIndex_1, get_lastIndex_0($this.this$0__1.input_1));
        $this.nextSearchIndex_1 = -1;
      } else {
        var index = match.component1_7eebsc_k$();
        var length = match.component2_7eebsb_k$();
        $this.nextItem_1 = until($this.currentStartIndex_1, index);
        $this.currentStartIndex_1 = index + length | 0;
        $this.nextSearchIndex_1 = $this.currentStartIndex_1 + (length === 0 ? 1 : 0) | 0;
      }
    }
    $this.nextState_1 = 1;
  }
}
function DelimitedRangesSequence$iterator$1(this$0) {
  this.this$0__1 = this$0;
  this.nextState_1 = -1;
  this.currentStartIndex_1 = coerceIn_1(this$0.startIndex_1, 0, charSequenceLength(this$0.input_1));
  this.nextSearchIndex_1 = this.currentStartIndex_1;
  this.nextItem_1 = null;
  this.counter_1 = 0;
}
protoOf(DelimitedRangesSequence$iterator$1).next_20eer_k$ = function () {
  if (this.nextState_1 === -1) {
    calcNext(this);
  }
  if (this.nextState_1 === 0)
    throw NoSuchElementException_init_$Create$();
  var tmp = this.nextItem_1;
  var result = tmp instanceof IntRange ? tmp : THROW_CCE();
  this.nextItem_1 = null;
  this.nextState_1 = -1;
  return result;
};
protoOf(DelimitedRangesSequence$iterator$1).hasNext_bitz1p_k$ = function () {
  if (this.nextState_1 === -1) {
    calcNext(this);
  }
  return this.nextState_1 === 1;
};
function DelimitedRangesSequence(input, startIndex, limit, getNextMatch) {
  this.input_1 = input;
  this.startIndex_1 = startIndex;
  this.limit_1 = limit;
  this.getNextMatch_1 = getNextMatch;
}
protoOf(DelimitedRangesSequence).iterator_jk1svi_k$ = function () {
  return new DelimitedRangesSequence$iterator$1(this);
};
function get_lastIndex_0(_this__u8e3s4) {
  return charSequenceLength(_this__u8e3s4) - 1 | 0;
}
function indexOf_2(_this__u8e3s4, other, startIndex, endIndex, ignoreCase, last) {
  last = last === VOID ? false : last;
  var indices = !last ? numberRangeToNumber(coerceAtLeast(startIndex, 0), coerceAtMost_0(endIndex, charSequenceLength(_this__u8e3s4))) : downTo(coerceAtMost_0(startIndex, get_lastIndex_0(_this__u8e3s4)), coerceAtLeast(endIndex, 0));
  var tmp;
  if (typeof _this__u8e3s4 === 'string') {
    tmp = typeof other === 'string';
  } else {
    tmp = false;
  }
  if (tmp) {
    var inductionVariable = indices.first_1;
    var last_0 = indices.last_1;
    var step = indices.step_1;
    if (step > 0 && inductionVariable <= last_0 || (step < 0 && last_0 <= inductionVariable))
      do {
        var index = inductionVariable;
        inductionVariable = inductionVariable + step | 0;
        if (regionMatches(other, 0, _this__u8e3s4, index, other.length, ignoreCase))
          return index;
      }
       while (!(index === last_0));
  } else {
    var inductionVariable_0 = indices.first_1;
    var last_1 = indices.last_1;
    var step_0 = indices.step_1;
    if (step_0 > 0 && inductionVariable_0 <= last_1 || (step_0 < 0 && last_1 <= inductionVariable_0))
      do {
        var index_0 = inductionVariable_0;
        inductionVariable_0 = inductionVariable_0 + step_0 | 0;
        if (regionMatchesImpl(other, 0, _this__u8e3s4, index_0, charSequenceLength(other), ignoreCase))
          return index_0;
      }
       while (!(index_0 === last_1));
  }
  return -1;
}
function regionMatchesImpl(_this__u8e3s4, thisOffset, other, otherOffset, length, ignoreCase) {
  if (otherOffset < 0 || thisOffset < 0 || thisOffset > (charSequenceLength(_this__u8e3s4) - length | 0) || otherOffset > (charSequenceLength(other) - length | 0)) {
    return false;
  }
  var inductionVariable = 0;
  if (inductionVariable < length)
    do {
      var index = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      if (!equals_0(charSequenceGet(_this__u8e3s4, thisOffset + index | 0), charSequenceGet(other, otherOffset + index | 0), ignoreCase))
        return false;
    }
     while (inductionVariable < length);
  return true;
}
function isBlank(_this__u8e3s4) {
  var tmp$ret$0;
  $l$block: {
    // Inline function 'kotlin.text.all' call
    var inductionVariable = 0;
    while (inductionVariable < charSequenceLength(_this__u8e3s4)) {
      var element = charSequenceGet(_this__u8e3s4, inductionVariable);
      inductionVariable = inductionVariable + 1 | 0;
      if (!isWhitespace(element)) {
        tmp$ret$0 = false;
        break $l$block;
      }
    }
    tmp$ret$0 = true;
  }
  return tmp$ret$0;
}
function rangesDelimitedBy$lambda($delimiters, $ignoreCase) {
  return function ($this$DelimitedRangesSequence, currentIndex) {
    // Inline function 'kotlin.let' call
    var it = indexOfAny($this$DelimitedRangesSequence, $delimiters, currentIndex, $ignoreCase);
    return it < 0 ? null : to(it, 1);
  };
}
function UnsafeLazyImpl(initializer) {
  this.initializer_1 = initializer;
  this._value_1 = UNINITIALIZED_VALUE_instance;
}
protoOf(UnsafeLazyImpl).get_value_j01efc_k$ = function () {
  if (this._value_1 === UNINITIALIZED_VALUE_instance) {
    this._value_1 = ensureNotNull(this.initializer_1)();
    this.initializer_1 = null;
  }
  return this._value_1;
};
protoOf(UnsafeLazyImpl).isInitialized_2wsk3a_k$ = function () {
  return !(this._value_1 === UNINITIALIZED_VALUE_instance);
};
protoOf(UnsafeLazyImpl).toString = function () {
  return this.isInitialized_2wsk3a_k$() ? toString_0(this.get_value_j01efc_k$()) : 'Lazy value not initialized yet.';
};
function UNINITIALIZED_VALUE() {
}
var UNINITIALIZED_VALUE_instance;
function UNINITIALIZED_VALUE_getInstance() {
  return UNINITIALIZED_VALUE_instance;
}
function Pair(first, second) {
  this.first_1 = first;
  this.second_1 = second;
}
protoOf(Pair).toString = function () {
  return '(' + toString_0(this.first_1) + ', ' + toString_0(this.second_1) + ')';
};
protoOf(Pair).component1_7eebsc_k$ = function () {
  return this.first_1;
};
protoOf(Pair).component2_7eebsb_k$ = function () {
  return this.second_1;
};
protoOf(Pair).hashCode = function () {
  var result = this.first_1 == null ? 0 : hashCode_0(this.first_1);
  result = imul_0(result, 31) + (this.second_1 == null ? 0 : hashCode_0(this.second_1)) | 0;
  return result;
};
protoOf(Pair).equals = function (other) {
  if (this === other)
    return true;
  if (!(other instanceof Pair))
    return false;
  if (!equals(this.first_1, other.first_1))
    return false;
  if (!equals(this.second_1, other.second_1))
    return false;
  return true;
};
function to(_this__u8e3s4, that) {
  return new Pair(_this__u8e3s4, that);
}
function Triple(first, second, third) {
  this.first_1 = first;
  this.second_1 = second;
  this.third_1 = third;
}
protoOf(Triple).toString = function () {
  return '(' + toString_0(this.first_1) + ', ' + toString_0(this.second_1) + ', ' + toString_0(this.third_1) + ')';
};
protoOf(Triple).component1_7eebsc_k$ = function () {
  return this.first_1;
};
protoOf(Triple).component2_7eebsb_k$ = function () {
  return this.second_1;
};
protoOf(Triple).component3_7eebsa_k$ = function () {
  return this.third_1;
};
protoOf(Triple).hashCode = function () {
  var result = this.first_1 == null ? 0 : hashCode_0(this.first_1);
  result = imul_0(result, 31) + (this.second_1 == null ? 0 : hashCode_0(this.second_1)) | 0;
  result = imul_0(result, 31) + (this.third_1 == null ? 0 : hashCode_0(this.third_1)) | 0;
  return result;
};
protoOf(Triple).equals = function (other) {
  if (this === other)
    return true;
  if (!(other instanceof Triple))
    return false;
  if (!equals(this.first_1, other.first_1))
    return false;
  if (!equals(this.second_1, other.second_1))
    return false;
  if (!equals(this.third_1, other.third_1))
    return false;
  return true;
};
var WeaponKind_MELEE_instance;
var WeaponKind_SPIN_instance;
var WeaponKind_SHOT_instance;
var WeaponKind_LOB_instance;
var WeaponKind_BEAM_instance;
var WeaponKind_SPREAD_instance;
var WeaponKind_BOOMERANG_instance;
var WeaponKind_entriesInitialized;
function WeaponKind_initEntries() {
  if (WeaponKind_entriesInitialized)
    return Unit_instance;
  WeaponKind_entriesInitialized = true;
  WeaponKind_MELEE_instance = new WeaponKind('MELEE', 0);
  WeaponKind_SPIN_instance = new WeaponKind('SPIN', 1);
  WeaponKind_SHOT_instance = new WeaponKind('SHOT', 2);
  WeaponKind_LOB_instance = new WeaponKind('LOB', 3);
  WeaponKind_BEAM_instance = new WeaponKind('BEAM', 4);
  WeaponKind_SPREAD_instance = new WeaponKind('SPREAD', 5);
  WeaponKind_BOOMERANG_instance = new WeaponKind('BOOMERANG', 6);
}
function WeaponKind(name, ordinal) {
  Enum.call(this, name, ordinal);
}
var Effect_NONE_instance;
var Effect_FIRE_instance;
var Effect_ICE_instance;
var Effect_SHOCK_instance;
var Effect_GOO_instance;
var Effect_entriesInitialized;
function Effect_initEntries() {
  if (Effect_entriesInitialized)
    return Unit_instance;
  Effect_entriesInitialized = true;
  Effect_NONE_instance = new Effect('NONE', 0);
  Effect_FIRE_instance = new Effect('FIRE', 1);
  Effect_ICE_instance = new Effect('ICE', 2);
  Effect_SHOCK_instance = new Effect('SHOCK', 3);
  Effect_GOO_instance = new Effect('GOO', 4);
}
function Effect(name, ordinal) {
  Enum.call(this, name, ordinal);
}
function Part(id, name) {
  this.id_1 = id;
  this.name_1 = name;
}
protoOf(Part).toString = function () {
  return 'Part(id=' + this.id_1 + ', name=' + this.name_1 + ')';
};
protoOf(Part).hashCode = function () {
  var result = getStringHashCode(this.id_1);
  result = imul_0(result, 31) + getStringHashCode(this.name_1) | 0;
  return result;
};
protoOf(Part).equals = function (other) {
  if (this === other)
    return true;
  if (!(other instanceof Part))
    return false;
  if (!(this.id_1 === other.id_1))
    return false;
  if (!(this.name_1 === other.name_1))
    return false;
  return true;
};
function Weapon(id, name, desc, kind, damage, cooldown, range, aoe, effect, minLevel, price, recipe) {
  this.id_1 = id;
  this.name_1 = name;
  this.desc_1 = desc;
  this.kind_1 = kind;
  this.damage_1 = damage;
  this.cooldown_1 = cooldown;
  this.range_1 = range;
  this.aoe_1 = aoe;
  this.effect_1 = effect;
  this.minLevel_1 = minLevel;
  this.price_1 = price;
  this.recipe_1 = recipe;
}
protoOf(Weapon).toString = function () {
  return 'Weapon(id=' + this.id_1 + ', name=' + this.name_1 + ', desc=' + this.desc_1 + ', kind=' + this.kind_1.toString() + ', damage=' + this.damage_1 + ', cooldown=' + this.cooldown_1 + ', range=' + this.range_1 + ', aoe=' + this.aoe_1 + ', effect=' + this.effect_1.toString() + ', minLevel=' + this.minLevel_1 + ', price=' + this.price_1 + ', recipe=' + toString_1(this.recipe_1) + ')';
};
protoOf(Weapon).hashCode = function () {
  var result = getStringHashCode(this.id_1);
  result = imul_0(result, 31) + getStringHashCode(this.name_1) | 0;
  result = imul_0(result, 31) + getStringHashCode(this.desc_1) | 0;
  result = imul_0(result, 31) + this.kind_1.hashCode() | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.damage_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.cooldown_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.range_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.aoe_1) | 0;
  result = imul_0(result, 31) + this.effect_1.hashCode() | 0;
  result = imul_0(result, 31) + this.minLevel_1 | 0;
  result = imul_0(result, 31) + this.price_1 | 0;
  result = imul_0(result, 31) + hashCode_0(this.recipe_1) | 0;
  return result;
};
protoOf(Weapon).equals = function (other) {
  if (this === other)
    return true;
  if (!(other instanceof Weapon))
    return false;
  if (!(this.id_1 === other.id_1))
    return false;
  if (!(this.name_1 === other.name_1))
    return false;
  if (!(this.desc_1 === other.desc_1))
    return false;
  if (!this.kind_1.equals(other.kind_1))
    return false;
  if (!equals(this.damage_1, other.damage_1))
    return false;
  if (!equals(this.cooldown_1, other.cooldown_1))
    return false;
  if (!equals(this.range_1, other.range_1))
    return false;
  if (!equals(this.aoe_1, other.aoe_1))
    return false;
  if (!this.effect_1.equals(other.effect_1))
    return false;
  if (!(this.minLevel_1 === other.minLevel_1))
    return false;
  if (!(this.price_1 === other.price_1))
    return false;
  if (!equals(this.recipe_1, other.recipe_1))
    return false;
  return true;
};
function Power(id, name, desc, minLevel, cooldown) {
  this.id_1 = id;
  this.name_1 = name;
  this.desc_1 = desc;
  this.minLevel_1 = minLevel;
  this.cooldown_1 = cooldown;
}
protoOf(Power).toString = function () {
  return 'Power(id=' + this.id_1 + ', name=' + this.name_1 + ', desc=' + this.desc_1 + ', minLevel=' + this.minLevel_1 + ', cooldown=' + this.cooldown_1 + ')';
};
protoOf(Power).hashCode = function () {
  var result = getStringHashCode(this.id_1);
  result = imul_0(result, 31) + getStringHashCode(this.name_1) | 0;
  result = imul_0(result, 31) + getStringHashCode(this.desc_1) | 0;
  result = imul_0(result, 31) + this.minLevel_1 | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.cooldown_1) | 0;
  return result;
};
protoOf(Power).equals = function (other) {
  if (this === other)
    return true;
  if (!(other instanceof Power))
    return false;
  if (!(this.id_1 === other.id_1))
    return false;
  if (!(this.name_1 === other.name_1))
    return false;
  if (!(this.desc_1 === other.desc_1))
    return false;
  if (!(this.minLevel_1 === other.minLevel_1))
    return false;
  if (!equals(this.cooldown_1, other.cooldown_1))
    return false;
  return true;
};
function Upgrade(id, name, desc, baseCost, max) {
  this.id_1 = id;
  this.name_1 = name;
  this.desc_1 = desc;
  this.baseCost_1 = baseCost;
  this.max_1 = max;
}
protoOf(Upgrade).toString = function () {
  return 'Upgrade(id=' + this.id_1 + ', name=' + this.name_1 + ', desc=' + this.desc_1 + ', baseCost=' + this.baseCost_1 + ', max=' + this.max_1 + ')';
};
protoOf(Upgrade).hashCode = function () {
  var result = getStringHashCode(this.id_1);
  result = imul_0(result, 31) + getStringHashCode(this.name_1) | 0;
  result = imul_0(result, 31) + getStringHashCode(this.desc_1) | 0;
  result = imul_0(result, 31) + this.baseCost_1 | 0;
  result = imul_0(result, 31) + this.max_1 | 0;
  return result;
};
protoOf(Upgrade).equals = function (other) {
  if (this === other)
    return true;
  if (!(other instanceof Upgrade))
    return false;
  if (!(this.id_1 === other.id_1))
    return false;
  if (!(this.name_1 === other.name_1))
    return false;
  if (!(this.desc_1 === other.desc_1))
    return false;
  if (!(this.baseCost_1 === other.baseCost_1))
    return false;
  if (!(this.max_1 === other.max_1))
    return false;
  return true;
};
function Cosmetic(id, slot, name, price, cloth, minLevel) {
  this.id_1 = id;
  this.slot_1 = slot;
  this.name_1 = name;
  this.price_1 = price;
  this.cloth_1 = cloth;
  this.minLevel_1 = minLevel;
}
protoOf(Cosmetic).toString = function () {
  return 'Cosmetic(id=' + this.id_1 + ', slot=' + this.slot_1 + ', name=' + this.name_1 + ', price=' + this.price_1 + ', cloth=' + this.cloth_1 + ', minLevel=' + this.minLevel_1 + ')';
};
protoOf(Cosmetic).hashCode = function () {
  var result = getStringHashCode(this.id_1);
  result = imul_0(result, 31) + getStringHashCode(this.slot_1) | 0;
  result = imul_0(result, 31) + getStringHashCode(this.name_1) | 0;
  result = imul_0(result, 31) + this.price_1 | 0;
  result = imul_0(result, 31) + this.cloth_1 | 0;
  result = imul_0(result, 31) + this.minLevel_1 | 0;
  return result;
};
protoOf(Cosmetic).equals = function (other) {
  if (this === other)
    return true;
  if (!(other instanceof Cosmetic))
    return false;
  if (!(this.id_1 === other.id_1))
    return false;
  if (!(this.slot_1 === other.slot_1))
    return false;
  if (!(this.name_1 === other.name_1))
    return false;
  if (!(this.price_1 === other.price_1))
    return false;
  if (!(this.cloth_1 === other.cloth_1))
    return false;
  if (!(this.minLevel_1 === other.minLevel_1))
    return false;
  return true;
};
var Brain_WALKER_instance;
var Brain_RUNNER_instance;
var Brain_TANK_instance;
var Brain_CHARGER_instance;
var Brain_FLYER_instance;
var Brain_BOMBER_instance;
var Brain_SHOOTER_instance;
var Brain_SPLITTER_instance;
var Brain_BOSS_instance;
var Brain_entriesInitialized;
function Brain_initEntries() {
  if (Brain_entriesInitialized)
    return Unit_instance;
  Brain_entriesInitialized = true;
  Brain_WALKER_instance = new Brain('WALKER', 0);
  Brain_RUNNER_instance = new Brain('RUNNER', 1);
  Brain_TANK_instance = new Brain('TANK', 2);
  Brain_CHARGER_instance = new Brain('CHARGER', 3);
  Brain_FLYER_instance = new Brain('FLYER', 4);
  Brain_BOMBER_instance = new Brain('BOMBER', 5);
  Brain_SHOOTER_instance = new Brain('SHOOTER', 6);
  Brain_SPLITTER_instance = new Brain('SPLITTER', 7);
  Brain_BOSS_instance = new Brain('BOSS', 8);
}
function Brain(name, ordinal) {
  Enum.call(this, name, ordinal);
}
function EnemyKind(id, name, zombie, brain, hp, damage, speed, range, height, width, coins, xp, skins) {
  skins = skins === VOID ? 1 : skins;
  this.id_1 = id;
  this.name_1 = name;
  this.zombie_1 = zombie;
  this.brain_1 = brain;
  this.hp_1 = hp;
  this.damage_1 = damage;
  this.speed_1 = speed;
  this.range_1 = range;
  this.height_1 = height;
  this.width_1 = width;
  this.coins_1 = coins;
  this.xp_1 = xp;
  this.skins_1 = skins;
}
protoOf(EnemyKind).toString = function () {
  return 'EnemyKind(id=' + this.id_1 + ', name=' + this.name_1 + ', zombie=' + this.zombie_1 + ', brain=' + this.brain_1.toString() + ', hp=' + this.hp_1 + ', damage=' + this.damage_1 + ', speed=' + this.speed_1 + ', range=' + this.range_1 + ', height=' + this.height_1 + ', width=' + this.width_1 + ', coins=' + this.coins_1 + ', xp=' + this.xp_1 + ', skins=' + this.skins_1 + ')';
};
protoOf(EnemyKind).hashCode = function () {
  var result = getStringHashCode(this.id_1);
  result = imul_0(result, 31) + getStringHashCode(this.name_1) | 0;
  result = imul_0(result, 31) + getBooleanHashCode(this.zombie_1) | 0;
  result = imul_0(result, 31) + this.brain_1.hashCode() | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.hp_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.damage_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.speed_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.range_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.height_1) | 0;
  result = imul_0(result, 31) + getNumberHashCode(this.width_1) | 0;
  result = imul_0(result, 31) + this.coins_1 | 0;
  result = imul_0(result, 31) + this.xp_1 | 0;
  result = imul_0(result, 31) + this.skins_1 | 0;
  return result;
};
protoOf(EnemyKind).equals = function (other) {
  if (this === other)
    return true;
  if (!(other instanceof EnemyKind))
    return false;
  if (!(this.id_1 === other.id_1))
    return false;
  if (!(this.name_1 === other.name_1))
    return false;
  if (!(this.zombie_1 === other.zombie_1))
    return false;
  if (!this.brain_1.equals(other.brain_1))
    return false;
  if (!equals(this.hp_1, other.hp_1))
    return false;
  if (!equals(this.damage_1, other.damage_1))
    return false;
  if (!equals(this.speed_1, other.speed_1))
    return false;
  if (!equals(this.range_1, other.range_1))
    return false;
  if (!equals(this.height_1, other.height_1))
    return false;
  if (!equals(this.width_1, other.width_1))
    return false;
  if (!(this.coins_1 === other.coins_1))
    return false;
  if (!(this.xp_1 === other.xp_1))
    return false;
  if (!(this.skins_1 === other.skins_1))
    return false;
  return true;
};
function Achievement(id, stat, name, text, steps, reward) {
  this.id_1 = id;
  this.stat_1 = stat;
  this.name_1 = name;
  this.text_1 = text;
  this.steps_1 = steps;
  this.reward_1 = reward;
}
protoOf(Achievement).toString = function () {
  return 'Achievement(id=' + this.id_1 + ', stat=' + this.stat_1 + ', name=' + this.name_1 + ', text=' + this.text_1 + ', steps=' + toString_1(this.steps_1) + ', reward=' + this.reward_1 + ')';
};
protoOf(Achievement).hashCode = function () {
  var result = getStringHashCode(this.id_1);
  result = imul_0(result, 31) + getStringHashCode(this.stat_1) | 0;
  result = imul_0(result, 31) + getStringHashCode(this.name_1) | 0;
  result = imul_0(result, 31) + getStringHashCode(this.text_1) | 0;
  result = imul_0(result, 31) + hashCode_0(this.steps_1) | 0;
  result = imul_0(result, 31) + this.reward_1 | 0;
  return result;
};
protoOf(Achievement).equals = function (other) {
  if (this === other)
    return true;
  if (!(other instanceof Achievement))
    return false;
  if (!(this.id_1 === other.id_1))
    return false;
  if (!(this.stat_1 === other.stat_1))
    return false;
  if (!(this.name_1 === other.name_1))
    return false;
  if (!(this.text_1 === other.text_1))
    return false;
  if (!equals(this.steps_1, other.steps_1))
    return false;
  if (!(this.reward_1 === other.reward_1))
    return false;
  return true;
};
function w($this, id, name, desc, kind, dmg, cd, range, aoe, fx, lvl, price, recipe) {
  return new Weapon(id, name, desc, kind, dmg, cd, range, aoe, fx, lvl, price, mapOf_0(recipe.slice()));
}
function c($this, slot, id, name, price, cloth, lvl) {
  cloth = cloth === VOID ? 0 : cloth;
  lvl = lvl === VOID ? 1 : lvl;
  return new Cosmetic(slot + '.' + id, slot, name, price, cloth, lvl);
}
function Catalog$toJson$lambda($this$json) {
  var tmp = Catalog_getInstance().parts_1;
  $this$json.arr_ykja2b_k$('parts', tmp, Catalog$toJson$lambda$lambda);
  var tmp_0 = Catalog_getInstance().weapons_1;
  $this$json.arr_ykja2b_k$('weapons', tmp_0, Catalog$toJson$lambda$lambda_0);
  var tmp_1 = Catalog_getInstance().powers_1;
  $this$json.arr_ykja2b_k$('powers', tmp_1, Catalog$toJson$lambda$lambda_1);
  var tmp_2 = Catalog_getInstance().upgrades_1;
  $this$json.arr_ykja2b_k$('upgrades', tmp_2, Catalog$toJson$lambda$lambda_2);
  var tmp_3 = Catalog_getInstance().cosmetics_1;
  $this$json.arr_ykja2b_k$('cosmetics', tmp_3, Catalog$toJson$lambda$lambda_3);
  var tmp_4 = Catalog_getInstance().enemies_1;
  $this$json.arr_ykja2b_k$('enemies', tmp_4, Catalog$toJson$lambda$lambda_4);
  var tmp_5 = Catalog_getInstance().achievements_1;
  $this$json.arr_ykja2b_k$('achievements', tmp_5, Catalog$toJson$lambda$lambda_5);
  return Unit_instance;
}
function Catalog$toJson$lambda$lambda($this$arr, it) {
  $this$arr.obj_rq38ps_k$(Catalog$toJson$lambda$lambda$lambda(it));
  return Unit_instance;
}
function Catalog$toJson$lambda$lambda$lambda($it) {
  return function ($this$obj) {
    $this$obj.s_phix99_k$('id', $it.id_1);
    $this$obj.s_phix99_k$('name', $it.name_1);
    return Unit_instance;
  };
}
function Catalog$toJson$lambda$lambda_0($this$arr, it) {
  $this$arr.obj_rq38ps_k$(Catalog$toJson$lambda$lambda$lambda_0(it));
  return Unit_instance;
}
function Catalog$toJson$lambda$lambda$lambda$lambda($it) {
  return function ($this$obj) {
    // Inline function 'kotlin.collections.forEach' call
    // Inline function 'kotlin.collections.iterator' call
    var _iterator__ex2g4s = $it.recipe_1.get_entries_p20ztl_k$().iterator_jk1svi_k$();
    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
      var element = _iterator__ex2g4s.next_20eer_k$();
      // Inline function 'kotlin.collections.component1' call
      var k = element.get_key_18j28a_k$();
      // Inline function 'kotlin.collections.component2' call
      var v = element.get_value_j01efc_k$();
      $this$obj.n_vexftd_k$(k, v);
    }
    return Unit_instance;
  };
}
function Catalog$toJson$lambda$lambda$lambda_0($it) {
  return function ($this$obj) {
    $this$obj.s_phix99_k$('id', $it.id_1);
    $this$obj.s_phix99_k$('name', $it.name_1);
    $this$obj.s_phix99_k$('desc', $it.desc_1);
    // Inline function 'kotlin.text.lowercase' call
    // Inline function 'kotlin.js.asDynamic' call
    var tmp$ret$0 = $it.kind_1.name_1.toLowerCase();
    $this$obj.s_phix99_k$('kind', tmp$ret$0);
    $this$obj.n_vexftd_k$('dmg', $it.damage_1);
    $this$obj.n_vexftd_k$('cd', $it.cooldown_1);
    $this$obj.n_vexftd_k$('range', $it.range_1);
    $this$obj.n_vexftd_k$('aoe', $it.aoe_1);
    // Inline function 'kotlin.text.lowercase' call
    // Inline function 'kotlin.js.asDynamic' call
    var tmp$ret$2 = $it.effect_1.name_1.toLowerCase();
    $this$obj.s_phix99_k$('fx', tmp$ret$2);
    $this$obj.n_vexftd_k$('lvl', $it.minLevel_1);
    $this$obj.n_vexftd_k$('price', $it.price_1);
    $this$obj.key_2cdf3v_k$('recipe');
    $this$obj.obj_rq38ps_k$(Catalog$toJson$lambda$lambda$lambda$lambda($it));
    return Unit_instance;
  };
}
function Catalog$toJson$lambda$lambda_1($this$arr, it) {
  $this$arr.obj_rq38ps_k$(Catalog$toJson$lambda$lambda$lambda_1(it));
  return Unit_instance;
}
function Catalog$toJson$lambda$lambda$lambda_1($it) {
  return function ($this$obj) {
    $this$obj.s_phix99_k$('id', $it.id_1);
    $this$obj.s_phix99_k$('name', $it.name_1);
    $this$obj.s_phix99_k$('desc', $it.desc_1);
    $this$obj.n_vexftd_k$('lvl', $it.minLevel_1);
    $this$obj.n_vexftd_k$('cd', $it.cooldown_1);
    return Unit_instance;
  };
}
function Catalog$toJson$lambda$lambda_2($this$arr, it) {
  $this$arr.obj_rq38ps_k$(Catalog$toJson$lambda$lambda$lambda_2(it));
  return Unit_instance;
}
function Catalog$toJson$lambda$lambda$lambda_2($it) {
  return function ($this$obj) {
    $this$obj.s_phix99_k$('id', $it.id_1);
    $this$obj.s_phix99_k$('name', $it.name_1);
    $this$obj.s_phix99_k$('desc', $it.desc_1);
    $this$obj.n_vexftd_k$('max', $it.max_1);
    return Unit_instance;
  };
}
function Catalog$toJson$lambda$lambda_3($this$arr, it) {
  $this$arr.obj_rq38ps_k$(Catalog$toJson$lambda$lambda$lambda_3(it));
  return Unit_instance;
}
function Catalog$toJson$lambda$lambda$lambda_3($it) {
  return function ($this$obj) {
    $this$obj.s_phix99_k$('id', $it.id_1);
    $this$obj.s_phix99_k$('slot', $it.slot_1);
    $this$obj.s_phix99_k$('name', $it.name_1);
    $this$obj.n_vexftd_k$('price', $it.price_1);
    $this$obj.n_vexftd_k$('cloth', $it.cloth_1);
    $this$obj.n_vexftd_k$('lvl', $it.minLevel_1);
    return Unit_instance;
  };
}
function Catalog$toJson$lambda$lambda_4($this$arr, it) {
  $this$arr.obj_rq38ps_k$(Catalog$toJson$lambda$lambda$lambda_4(it));
  return Unit_instance;
}
function Catalog$toJson$lambda$lambda$lambda_4($it) {
  return function ($this$obj) {
    $this$obj.s_phix99_k$('id', $it.id_1);
    $this$obj.s_phix99_k$('name', $it.name_1);
    $this$obj.n_vexftd_k$('h', $it.height_1);
    $this$obj.n_vexftd_k$('w', $it.width_1);
    $this$obj.b_ax0pod_k$('boss', $it.brain_1.equals(Brain_BOSS_getInstance()));
    $this$obj.b_ax0pod_k$('fly', $it.brain_1.equals(Brain_FLYER_getInstance()));
    return Unit_instance;
  };
}
function Catalog$toJson$lambda$lambda_5($this$arr, it) {
  $this$arr.obj_rq38ps_k$(Catalog$toJson$lambda$lambda$lambda_5(it));
  return Unit_instance;
}
function Catalog$toJson$lambda$lambda$lambda_5($it) {
  return function ($this$obj) {
    $this$obj.s_phix99_k$('id', $it.id_1);
    $this$obj.s_phix99_k$('stat', $it.stat_1);
    $this$obj.s_phix99_k$('name', $it.name_1);
    $this$obj.s_phix99_k$('text', $it.text_1);
    return Unit_instance;
  };
}
function Catalog() {
  Catalog_instance = this;
  this.parts_1 = listOf_0([new Part('cabo', 'Cabo de vassoura'), new Part('lamina', 'L\xE2mina'), new Part('motor', 'Motor de ventilador'), new Part('pilha', 'Pilha'), new Part('fita', 'Fita adesiva'), new Part('mola', 'Mola'), new Part('panela', 'Panela'), new Part('garrafa', 'Garrafa PET'), new Part('fogos', 'Roj\xE3o'), new Part('prego', 'Pregos'), new Part('ima', '\xCDm\xE3'), new Part('gelo', 'Picol\xE9 eterno'), new Part('pimenta', 'Pimenta brava'), new Part('retalho', 'Retalho')]);
  var tmp = this;
  // Inline function 'kotlin.collections.map' call
  var this_0 = this.parts_1;
  // Inline function 'kotlin.collections.mapTo' call
  var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
  var _iterator__ex2g4s = this_0.iterator_jk1svi_k$();
  while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
    var item = _iterator__ex2g4s.next_20eer_k$();
    var tmp$ret$2 = item.id_1;
    destination.add_utx5q5_k$(tmp$ret$2);
  }
  tmp.partIds_1 = destination;
  this.weapons_1 = listOf_0([w(this, 'vassoura', 'Vassoura', 'Varreu, morreu.', WeaponKind_MELEE_getInstance(), 12.0, 0.5, 120.0, 0.0, Effect_NONE_getInstance(), 1, 0, []), w(this, 'frigideira', 'Frigideira', 'Faz p\xE9\xE9\xE9\xE9im na cabe\xE7a.', WeaponKind_MELEE_getInstance(), 20.0, 0.62, 112.0, 0.0, Effect_NONE_getInstance(), 1, 10, [to('panela', 1), to('cabo', 1)]), w(this, 'estilingue', 'Estilingue de Coxinha', 'Salgado a 200 por hora.', WeaponKind_SHOT_getInstance(), 14.0, 0.48, 520.0, 0.0, Effect_NONE_getInstance(), 1, 15, [to('cabo', 1), to('mola', 1)]), w(this, 'tacao', 'Tac\xE3o de Prego', 'Taco, prego e m\xE1 inten\xE7\xE3o.', WeaponKind_MELEE_getInstance(), 27.0, 0.66, 128.0, 0.0, Effect_NONE_getInstance(), 2, 25, [to('cabo', 2), to('prego', 2)]), w(this, 'chinelo', 'Chinelo Teleguiado', 'Toda m\xE3e sabe: ele volta.', WeaponKind_BOOMERANG_getInstance(), 17.0, 0.85, 460.0, 0.0, Effect_NONE_getInstance(), 2, 30, [to('fita', 2), to('mola', 1)]), w(this, 'raquete', 'Raquete El\xE9trica', 'Era para mosquito.', WeaponKind_MELEE_getInstance(), 21.0, 0.44, 120.0, 0.0, Effect_SHOCK_getInstance(), 3, 40, [to('cabo', 1), to('pilha', 2)]), w(this, 'ventiserra', 'Ventiserra', 'Refresca e fatia.', WeaponKind_SPIN_getInstance(), 11.0, 0.3, 150.0, 150.0, Effect_NONE_getInstance(), 4, 60, [to('motor', 1), to('lamina', 2)]), w(this, 'picolanca', 'Picolan\xE7a', 'Gela at\xE9 a alma.', WeaponKind_MELEE_getInstance(), 26.0, 0.58, 150.0, 0.0, Effect_ICE_getInstance(), 5, 70, [to('cabo', 2), to('gelo', 2)]), w(this, 'foguetepet', 'Foguete PET', 'Trabalho de ci\xEAncias nota 10.', WeaponKind_LOB_getInstance(), 40.0, 1.15, 560.0, 150.0, Effect_FIRE_getInstance(), 6, 90, [to('garrafa', 2), to('fogos', 1)]), w(this, 'guardachuva', 'Guarda-Chuva Girat\xF3rio', 'Chuva de sopapo.', WeaponKind_SPIN_getInstance(), 18.0, 0.4, 165.0, 165.0, Effect_NONE_getInstance(), 7, 110, [to('cabo', 1), to('motor', 1), to('fita', 2)]), w(this, 'soprador', 'Soprador de Pimenta', 'H\xE1lito de vatap\xE1.', WeaponKind_SPREAD_getInstance(), 9.0, 0.2, 260.0, 0.0, Effect_FIRE_getInstance(), 8, 130, [to('motor', 1), to('pimenta', 3)]), w(this, 'ioio', 'Ioi\xF4 Magn\xE9tico', 'Vai, gruda e volta.', WeaponKind_BOOMERANG_getInstance(), 26.0, 0.75, 480.0, 0.0, Effect_SHOCK_getInstance(), 9, 150, [to('ima', 2), to('fita', 2)]), w(this, 'espalhamilho', 'Espalha-Milho', 'Pipoca para todos.', WeaponKind_SPREAD_getInstance(), 34.0, 0.8, 300.0, 0.0, Effect_NONE_getInstance(), 10, 180, [to('panela', 1), to('fogos', 2), to('fita', 1)]), w(this, 'garfosserra', 'Garfosserra', 'Almo\xE7o em dois segundos.', WeaponKind_MELEE_getInstance(), 16.0, 0.2, 130.0, 0.0, Effect_NONE_getInstance(), 12, 220, [to('motor', 2), to('lamina', 2), to('cabo', 1)]), w(this, 'pressao', 'Canh\xE3o de Press\xE3o', 'S\xF3 abra depois do chiado.', WeaponKind_LOB_getInstance(), 66.0, 1.3, 600.0, 190.0, Effect_FIRE_getInstance(), 14, 260, [to('panela', 2), to('mola', 2), to('pimenta', 2)]), w(this, 'gelatinao', 'Martelo Gelatina', 'Pesado e treme-treme.', WeaponKind_MELEE_getInstance(), 62.0, 0.95, 160.0, 130.0, Effect_GOO_getInstance(), 16, 300, [to('cabo', 2), to('garrafa', 3), to('mola', 2)]), w(this, 'lasersqueijo', 'Laser de Queijo', 'Derrete tudo pelo caminho.', WeaponKind_BEAM_getInstance(), 23.0, 0.42, 620.0, 0.0, Effect_FIRE_getInstance(), 18, 350, [to('pilha', 3), to('ima', 2)]), w(this, 'pipa', 'Pipa Cortante', 'T\xE1 no ar, t\xE1 na \xE1rea.', WeaponKind_BOOMERANG_getInstance(), 44.0, 0.8, 600.0, 0.0, Effect_NONE_getInstance(), 20, 400, [to('lamina', 3), to('fita', 3), to('cabo', 2)]), w(this, 'bumbo', 'Bumbo S\xF4nico', 'Cad\xEAncia que empurra.', WeaponKind_SPIN_getInstance(), 40.0, 0.6, 230.0, 230.0, Effect_SHOCK_getInstance(), 23, 480, [to('panela', 3), to('pilha', 3)]), w(this, 'liquidifura', 'Liquidif\xFAria', 'Fun\xE7\xE3o pulsar infinita.', WeaponKind_SPIN_getInstance(), 24.0, 0.22, 175.0, 175.0, Effect_GOO_getInstance(), 26, 560, [to('motor', 3), to('lamina', 3), to('garrafa', 2)]), w(this, 'lancageladeira', 'Lan\xE7a-Geladeira', 'Entrega expressa de frio.', WeaponKind_LOB_getInstance(), 110.0, 1.4, 620.0, 220.0, Effect_ICE_getInstance(), 30, 650, [to('gelo', 5), to('motor', 2)]), w(this, 'berrante', 'Berrante El\xE9trico', 'O gado zumbi que lute.', WeaponKind_SPREAD_getInstance(), 62.0, 0.65, 360.0, 0.0, Effect_SHOCK_getInstance(), 34, 760, [to('pilha', 4), to('mola', 3), to('ima', 2)]), w(this, 'espetao', 'Espet\xE3o Flamejante', 'Domingo \xE9 dia.', WeaponKind_MELEE_getInstance(), 88.0, 0.55, 185.0, 90.0, Effect_FIRE_getInstance(), 38, 880, [to('lamina', 4), to('pimenta', 5), to('cabo', 3)]), w(this, 'varal', 'Varal de Trov\xE3o', 'Seca roupa e zumbi.', WeaponKind_BEAM_getInstance(), 70.0, 0.5, 720.0, 0.0, Effect_SHOCK_getInstance(), 45, 1200, [to('pilha', 6), to('cabo', 4), to('ima', 4)])]);
  var tmp_0 = this;
  // Inline function 'kotlin.collections.associateBy' call
  var this_1 = this.weapons_1;
  var capacity = coerceAtLeast(mapCapacity(collectionSizeOrDefault(this_1, 10)), 16);
  // Inline function 'kotlin.collections.associateByTo' call
  var destination_0 = LinkedHashMap_init_$Create$_0(capacity);
  var _iterator__ex2g4s_0 = this_1.iterator_jk1svi_k$();
  while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
    var element = _iterator__ex2g4s_0.next_20eer_k$();
    var tmp$ret$5 = element.id_1;
    destination_0.put_4fpzoq_k$(tmp$ret$5, element);
  }
  tmp_0.weaponById_1 = destination_0;
  this.powers_1 = listOf_0([new Power('arroto', 'Arroto S\xF4nico', 'Empurra e machuca todo mundo em volta.', 1, 9.0), new Power('turbo', 'Turbo Cafe\xEDna', 'Corre e bate muito mais r\xE1pido por 6 s.', 3, 18.0), new Power('bolha', 'Bolha de Chiclete', 'Ningu\xE9m te machuca por 4 s.', 5, 20.0), new Power('caldinho', 'Caldinho da V\xF3', 'Cura voc\xEA e quem estiver perto.', 8, 24.0), new Power('pimenta', 'Chuva de Pimenta', 'Fogo caindo do c\xE9u por 4 s.', 11, 22.0), new Power('ima', 'Pux\xE3o de \xCDm\xE3', 'Junta os monstros e deixa todos tontos.', 15, 18.0), new Power('gelatina', 'Clone de Gelatina', 'Os monstros batem nele, n\xE3o em voc\xEA.', 20, 26.0), new Power('queijo', 'Raio de Queijo', 'Um feixe gigante atravessa a rua.', 26, 28.0)]);
  var tmp_1 = this;
  // Inline function 'kotlin.collections.associateBy' call
  var this_2 = this.powers_1;
  var capacity_0 = coerceAtLeast(mapCapacity(collectionSizeOrDefault(this_2, 10)), 16);
  // Inline function 'kotlin.collections.associateByTo' call
  var destination_1 = LinkedHashMap_init_$Create$_0(capacity_0);
  var _iterator__ex2g4s_1 = this_2.iterator_jk1svi_k$();
  while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
    var element_0 = _iterator__ex2g4s_1.next_20eer_k$();
    var tmp$ret$8 = element_0.id_1;
    destination_1.put_4fpzoq_k$(tmp$ret$8, element_0);
  }
  tmp_1.powerById_1 = destination_1;
  this.upgrades_1 = listOf_0([new Upgrade('vida', 'Vida', 'Aguenta mais pancada', 20, 9999), new Upgrade('forca', 'For\xE7a', 'Bate mais forte', 25, 9999), new Upgrade('sorte', 'Sorte', 'Mais cr\xEDtico e mais tesouro', 30, 40), new Upgrade('pernas', 'Pernas', 'Corre mais r\xE1pido', 30, 25), new Upgrade('poder', 'Poder', 'Poderes mais fortes', 30, 9999)]);
  var tmp_2 = this;
  // Inline function 'kotlin.collections.associateBy' call
  var this_3 = this.upgrades_1;
  var capacity_1 = coerceAtLeast(mapCapacity(collectionSizeOrDefault(this_3, 10)), 16);
  // Inline function 'kotlin.collections.associateByTo' call
  var destination_2 = LinkedHashMap_init_$Create$_0(capacity_1);
  var _iterator__ex2g4s_2 = this_3.iterator_jk1svi_k$();
  while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
    var element_1 = _iterator__ex2g4s_2.next_20eer_k$();
    var tmp$ret$11 = element_1.id_1;
    destination_2.put_4fpzoq_k$(tmp$ret$11, element_1);
  }
  tmp_2.upgradeById_1 = destination_2;
  this.enemies_1 = listOf_0([new EnemyKind('zumbi', 'Zumbi', true, Brain_WALKER_getInstance(), 30.0, 7.0, 72.0, 62.0, 112.0, 56.0, 1, 5, 6), new EnemyKind('apressado', 'Zumbi Apressado', true, Brain_RUNNER_getInstance(), 22.0, 6.0, 185.0, 60.0, 104.0, 52.0, 1, 7, 3), new EnemyKind('bujao', 'Zumbi Buj\xE3o', true, Brain_TANK_getInstance(), 110.0, 16.0, 52.0, 78.0, 140.0, 108.0, 3, 16, 3), new EnemyKind('coxinha', 'Coxinha Brava', false, Brain_CHARGER_getInstance(), 40.0, 11.0, 90.0, 70.0, 104.0, 74.0, 2, 9), new EnemyKind('pastel', 'Pastel de Vento', false, Brain_FLYER_getInstance(), 24.0, 7.0, 150.0, 60.0, 80.0, 84.0, 2, 9), new EnemyKind('brigadeiro', 'Brigadeiro-Bomba', false, Brain_BOMBER_getInstance(), 26.0, 24.0, 135.0, 74.0, 78.0, 72.0, 2, 10), new EnemyKind('milho', 'Milho Metralha', false, Brain_SHOOTER_getInstance(), 34.0, 8.0, 70.0, 430.0, 118.0, 54.0, 2, 11), new EnemyKind('bule', 'Bule Cuspidor', false, Brain_SHOOTER_getInstance(), 52.0, 12.0, 56.0, 380.0, 96.0, 88.0, 3, 13), new EnemyKind('gelatina', 'Gelatina', false, Brain_SPLITTER_getInstance(), 48.0, 8.0, 85.0, 62.0, 88.0, 88.0, 2, 10), new EnemyKind('gelatininha', 'Gelatininha', false, Brain_RUNNER_getInstance(), 14.0, 4.0, 150.0, 50.0, 48.0, 48.0, 1, 3), new EnemyKind('jaca', 'Jaca Ninja', false, Brain_TANK_getInstance(), 130.0, 18.0, 66.0, 80.0, 124.0, 104.0, 4, 18), new EnemyKind('olhudo', 'Ovo Olhudo', false, Brain_FLYER_getInstance(), 40.0, 11.0, 110.0, 70.0, 92.0, 84.0, 3, 14), new EnemyKind('panelao', 'Panel\xE3o Sinistro', false, Brain_BOSS_getInstance(), 700.0, 20.0, 62.0, 130.0, 250.0, 230.0, 30, 130), new EnemyKind('geladeira', 'Dona Geladeira', false, Brain_BOSS_getInstance(), 900.0, 24.0, 58.0, 130.0, 300.0, 180.0, 40, 160), new EnemyKind('espaguete', 'Polvo de Espaguete', false, Brain_BOSS_getInstance(), 1000.0, 22.0, 80.0, 150.0, 260.0, 250.0, 50, 190), new EnemyKind('torradeira', 'Torratanque', false, Brain_BOSS_getInstance(), 1100.0, 26.0, 70.0, 140.0, 220.0, 240.0, 60, 220), new EnemyKind('bolorrei', 'Bolo Rei Zumbi', true, Brain_BOSS_getInstance(), 1300.0, 28.0, 56.0, 140.0, 300.0, 230.0, 80, 260)]);
  var tmp_3 = this;
  // Inline function 'kotlin.collections.associateBy' call
  var this_4 = this.enemies_1;
  var capacity_2 = coerceAtLeast(mapCapacity(collectionSizeOrDefault(this_4, 10)), 16);
  // Inline function 'kotlin.collections.associateByTo' call
  var destination_3 = LinkedHashMap_init_$Create$_0(capacity_2);
  var _iterator__ex2g4s_3 = this_4.iterator_jk1svi_k$();
  while (_iterator__ex2g4s_3.hasNext_bitz1p_k$()) {
    var element_2 = _iterator__ex2g4s_3.next_20eer_k$();
    var tmp$ret$14 = element_2.id_1;
    destination_3.put_4fpzoq_k$(tmp$ret$14, element_2);
  }
  tmp_3.enemyById_1 = destination_3;
  var tmp_4 = this;
  // Inline function 'kotlin.collections.filter' call
  var tmp0 = this.enemies_1;
  // Inline function 'kotlin.collections.filterTo' call
  var destination_4 = ArrayList_init_$Create$();
  var _iterator__ex2g4s_4 = tmp0.iterator_jk1svi_k$();
  while (_iterator__ex2g4s_4.hasNext_bitz1p_k$()) {
    var element_3 = _iterator__ex2g4s_4.next_20eer_k$();
    if (element_3.brain_1.equals(Brain_BOSS_getInstance())) {
      destination_4.add_utx5q5_k$(element_3);
    }
  }
  // Inline function 'kotlin.collections.map' call
  // Inline function 'kotlin.collections.mapTo' call
  var destination_5 = ArrayList_init_$Create$_0(collectionSizeOrDefault(destination_4, 10));
  var _iterator__ex2g4s_5 = destination_4.iterator_jk1svi_k$();
  while (_iterator__ex2g4s_5.hasNext_bitz1p_k$()) {
    var item_0 = _iterator__ex2g4s_5.next_20eer_k$();
    var tmp$ret$20 = item_0.id_1;
    destination_5.add_utx5q5_k$(tmp$ret$20);
  }
  tmp_4.bosses_1 = destination_5;
  this.cosmetics_1 = listOf_0([c(this, 'corpo', 'feijao', 'Feij\xE3o', 0), c(this, 'corpo', 'gota', 'Gota', 0), c(this, 'corpo', 'ovo', 'Ovo', 0), c(this, 'corpo', 'pera', 'Pera', 30), c(this, 'corpo', 'abacate', 'Abacate', 80, 0, 3), c(this, 'corpo', 'cacto', 'Cacto', 120, 0, 5), c(this, 'corpo', 'cogumelo', 'Cogumelo', 160, 0, 8), c(this, 'corpo', 'caracol', 'Caracol', 200, 0, 10), c(this, 'corpo', 'estrela', 'Estrela', 240, 0, 12), c(this, 'corpo', 'polvinho', 'Polvinho', 320, 0, 16), c(this, 'corpo', 'vulcao', 'Vulc\xE3o', 420, 0, 19), c(this, 'corpo', 'morcego', 'Morcego', 520, 0, 23), c(this, 'cor', 'tomate', 'Tomate', 0), c(this, 'cor', 'ceu', 'C\xE9u', 0), c(this, 'cor', 'limao', 'Lim\xE3o', 0), c(this, 'cor', 'manga', 'Manga', 0), c(this, 'cor', 'chiclete', 'Chiclete', 0), c(this, 'cor', 'uva', 'Uva', 0), c(this, 'cor', 'menta', 'Menta', 25), c(this, 'cor', 'laranja', 'Laranja', 25), c(this, 'cor', 'cacau', 'Cacau', 25), c(this, 'cor', 'nuvem', 'Nuvem', 60, 0, 4), c(this, 'cor', 'noite', 'Noite', 60, 0, 4), c(this, 'cor', 'ouro', 'Ouro', 500, 0, 20), c(this, 'olhos', 'normal', 'Arregalado', 0), c(this, 'olhos', 'sono', 'Com sono', 0), c(this, 'olhos', 'bravo', 'Bravo', 0), c(this, 'olhos', 'ciclope', 'Ciclope', 20), c(this, 'olhos', 'trio', 'Trio', 40, 0, 3), c(this, 'olhos', 'brilho', 'Brilhante', 40, 0, 3), c(this, 'olhos', 'estrabico', 'Vesgo', 30), c(this, 'olhos', 'coracao', 'Apaixonado', 90, 0, 7), c(this, 'boca', 'sorriso', 'Sorriso', 0), c(this, 'boca', 'reta', 'Tanto faz', 0), c(this, 'boca', 'bico', 'Bico', 0), c(this, 'boca', 'dentes', 'Dent\xE3o', 20), c(this, 'boca', 'lingua', 'Linguarudo', 20), c(this, 'boca', 'bigode', 'Bigod\xE3o', 50, 0, 3), c(this, 'boca', 'presa', 'Presas', 60, 0, 5), c(this, 'boca', 'batom', 'Beijo', 40), c(this, 'cabelo', 'nenhum', 'Careca', 0), c(this, 'cabelo', 'topete', 'Topete', 0), c(this, 'cabelo', 'franja', 'Franja', 0), c(this, 'cabelo', 'black', 'Black Power', 40), c(this, 'cabelo', 'moicano', 'Moicano', 50), c(this, 'cabelo', 'trancas', 'Tran\xE7as', 60), c(this, 'cabelo', 'coque', 'Coque', 40), c(this, 'cabelo', 'cachos', 'Cachos', 60), c(this, 'cabelo', 'raio', 'Raio', 120, 0, 6), c(this, 'cabelo', 'macarrao', 'Miojo', 180, 0, 9), c(this, 'chapeu', 'nenhum', 'Sem chap\xE9u', 0), c(this, 'chapeu', 'bone', 'Bon\xE9', 20, 1), c(this, 'chapeu', 'palha', 'Chap\xE9u de Palha', 30, 2), c(this, 'chapeu', 'panela', 'Capacete Panela', 45, 1), c(this, 'chapeu', 'cone', 'Cone', 50, 1), c(this, 'chapeu', 'touca', 'Touca de Pompom', 60, 3), c(this, 'chapeu', 'chef', 'Chef', 80, 4, 3), c(this, 'chapeu', 'cartola', 'Cartola', 120, 5, 5), c(this, 'chapeu', 'antena', 'Antena Maluca', 130, 4, 6), c(this, 'chapeu', 'abacaxi', 'Coroa de Abacaxi', 160, 5, 8), c(this, 'chapeu', 'cangaco', 'Cangaceiro', 200, 6, 10), c(this, 'chapeu', 'tubarao', 'Tubar\xE3o', 260, 8, 13), c(this, 'chapeu', 'astronauta', 'Astronauta', 340, 9, 17), c(this, 'chapeu', 'chifres', 'Chifrudo', 380, 8, 20), c(this, 'chapeu', 'coroa', 'Coroa Real', 800, 12, 28), c(this, 'oculos', 'nenhum', 'Sem \xF3culos', 0), c(this, 'oculos', 'redondo', 'Redondinho', 20, 1), c(this, 'oculos', 'sol', 'De Sol', 35, 1), c(this, 'oculos', 'coracao', 'Cora\xE7\xE3o', 60, 2), c(this, 'oculos', 'tresd', 'Cinema 3D', 70, 2, 3), c(this, 'oculos', 'mergulho', 'Mergulho', 90, 3, 5), c(this, 'oculos', 'monoculo', 'Mon\xF3culo', 120, 2, 7), c(this, 'oculos', 'estrela', 'Popstar', 180, 4, 10), c(this, 'oculos', 'visor', 'Visor Turbo', 300, 6, 15), c(this, 'roupa', 'nenhum', 'Pelad\xE3o', 0), c(this, 'roupa', 'listrada', 'Camiseta Listrada', 0), c(this, 'roupa', 'macacao', 'Macac\xE3o Jeans', 35, 2), c(this, 'roupa', 'praia', 'Camisa de Praia', 45, 3), c(this, 'roupa', 'moletom', 'Moletom', 55, 3), c(this, 'roupa', 'junina', 'Xadrez Junino', 70, 4, 2), c(this, 'roupa', 'chuva', 'Capa de Chuva', 80, 4, 3), c(this, 'roupa', 'dez', 'Camisa 10', 100, 4, 4), c(this, 'roupa', 'dolma', 'D\xF3lm\xE3 de Chef', 120, 5, 6), c(this, 'roupa', 'terno', 'Terno Chique', 180, 7, 9), c(this, 'roupa', 'colete', 'Colete de Bolsos', 200, 7, 11), c(this, 'roupa', 'carnaval', 'Carnaval', 280, 10, 14), c(this, 'roupa', 'heroi', 'Super-Treco', 360, 10, 18), c(this, 'roupa', 'espacial', 'Traje Espacial', 480, 12, 22), c(this, 'roupa', 'armadura', 'Armadura de Lata', 700, 14, 30), c(this, 'bota', 'branca', 'Bota Branca', 0), c(this, 'bota', 'tenis', 'T\xEAnis', 0), c(this, 'bota', 'galocha', 'Galocha', 25, 1), c(this, 'bota', 'chinelo', 'Chinelo', 25, 1), c(this, 'bota', 'coturno', 'Coturno', 60, 3, 3), c(this, 'bota', 'pantufa', 'Pantufa de Monstro', 90, 4, 5), c(this, 'bota', 'patins', 'Patins', 150, 5, 9), c(this, 'bota', 'palhaco', 'Sapat\xE3o', 200, 6, 12), c(this, 'bota', 'foguete', 'Bota-Foguete', 420, 10, 21), c(this, 'costas', 'nenhum', 'Nada', 0), c(this, 'costas', 'mochila', 'Mochila', 30, 2), c(this, 'costas', 'capa', 'Capa', 60, 4, 2), c(this, 'costas', 'violao', 'Viol\xE3o', 110, 3, 6), c(this, 'costas', 'asas', 'Asinhas', 190, 6, 10), c(this, 'costas', 'cauda', 'Cauda de Drag\xE3o', 260, 7, 14), c(this, 'costas', 'guardasol', 'Guarda-Sol', 300, 8, 16), c(this, 'costas', 'jato', 'Mochila a Jato', 550, 12, 24), c(this, 'costas', 'borboleta', 'Borboleta', 650, 14, 27)]);
  var tmp_5 = this;
  // Inline function 'kotlin.collections.associateBy' call
  var this_5 = this.cosmetics_1;
  var capacity_3 = coerceAtLeast(mapCapacity(collectionSizeOrDefault(this_5, 10)), 16);
  // Inline function 'kotlin.collections.associateByTo' call
  var destination_6 = LinkedHashMap_init_$Create$_0(capacity_3);
  var _iterator__ex2g4s_6 = this_5.iterator_jk1svi_k$();
  while (_iterator__ex2g4s_6.hasNext_bitz1p_k$()) {
    var element_4 = _iterator__ex2g4s_6.next_20eer_k$();
    var tmp$ret$23 = element_4.id_1;
    destination_6.put_4fpzoq_k$(tmp$ret$23, element_4);
  }
  tmp_5.cosmeticById_1 = destination_6;
  this.slots_1 = listOf_0(['corpo', 'cor', 'olhos', 'boca', 'cabelo', 'chapeu', 'oculos', 'roupa', 'bota', 'costas']);
  this.defaultLook_1 = mapOf_0([to('corpo', 'corpo.feijao'), to('cor', 'cor.ceu'), to('olhos', 'olhos.normal'), to('boca', 'boca.sorriso'), to('cabelo', 'cabelo.topete'), to('chapeu', 'chapeu.nenhum'), to('oculos', 'oculos.nenhum'), to('roupa', 'roupa.listrada'), to('bota', 'bota.branca'), to('costas', 'costas.nenhum')]);
  this.kills_1 = listOf_0([new Long(10, 0), new Long(50, 0), new Long(100, 0), new Long(250, 0), new Long(500, 0), new Long(1000, 0)]);
  this.few_1 = listOf_0([new Long(1, 0), new Long(3, 0), new Long(5, 0), new Long(10, 0), new Long(25, 0), new Long(50, 0)]);
  this.some_1 = listOf_0([new Long(5, 0), new Long(15, 0), new Long(30, 0), new Long(60, 0), new Long(120, 0), new Long(250, 0)]);
  this.baseAchievements_1 = listOf_0([new Achievement('zumbis', 'stat:zumbis', 'Faxina Geral', 'Derrote {n} zumbis', this.kills_1, 5), new Achievement('monstros', 'stat:monstros', 'Fome de Briga', 'Derrote {n} monstros de comida', this.kills_1, 5), new Achievement('cabeca', 'stat:cabeca', 'Na Moleira', 'Acerte {n} golpes na cabe\xE7a', listOf_0([new Long(5, 0), new Long(25, 0), new Long(75, 0), new Long(200, 0), new Long(500, 0), new Long(1200, 0)]), 5), new Achievement('chefes', 'stat:chefes', 'Peixe Grande', 'Derrote {n} {chef\xE3o|chef\xF5es}', this.few_1, 20), new Achievement('combo', 'max:combo', 'Combo Fam\xEDlia', 'Fa\xE7a um combo de {n}', listOf_0([new Long(10, 0), new Long(20, 0), new Long(35, 0), new Long(50, 0), new Long(80, 0), new Long(120, 0)]), 10), new Achievement('missoes', 'stat:missoes', 'Pau pra Toda Obra', 'Complete {n} miss\xF5es', listOf_0([new Long(3, 0), new Long(10, 0), new Long(25, 0), new Long(60, 0), new Long(120, 0), new Long(250, 0)]), 10), new Achievement('amigos', 'stat:missoes_amigos', 'Bonde Unido', 'Complete {n} {miss\xE3o|miss\xF5es} com amigos no mundo', this.few_1, 15), new Achievement('semcair', 'stat:missoes_semcair', 'Casca Grossa', 'Complete {n} miss\xF5es sem cair', this.some_1, 10), new Achievement('resgates', 'stat:resgates', 'Cora\xE7\xE3o de Ouro', 'Resgate {n} {sobrevivente|sobreviventes}', this.few_1, 15), new Achievement('levanta', 'stat:levantadas', 'Levanta, Parceiro', 'Levante um amigo ca\xEDdo {n} {vez|vezes}', this.few_1, 10), new Achievement('bau', 'stat:baus', 'Fu\xE7ador', 'Reviste {n} lugares', listOf_0([new Long(10, 0), new Long(40, 0), new Long(100, 0), new Long(250, 0), new Long(500, 0), new Long(1000, 0)]), 5), new Achievement('pecas', 'stat:pecas', 'Acumulador', 'Junte {n} pe\xE7as', listOf_0([new Long(20, 0), new Long(80, 0), new Long(200, 0), new Long(500, 0), new Long(1200, 0), new Long(3000, 0)]), 5), new Achievement('inventor', 'stat:armas', 'Inventor de Rua', 'Monte {n} {gambiarra|gambiarras}', listOf_0([new Long(1, 0), new Long(3, 0), new Long(6, 0), new Long(10, 0), new Long(16, 0), new Long(23, 0)]), 15), new Achievement('turbinar', 'stat:turbinadas', 'Mexe que Melhora', 'Turbine armas {n} vezes', this.some_1, 10), new Achievement('estilo', 'stat:roupas', 'Na R\xE9gua', 'Tenha {n} pe\xE7as de visual novas', listOf_0([new Long(3, 0), new Long(8, 0), new Long(15, 0), new Long(30, 0), new Long(50, 0), new Long(70, 0)]), 10), new Achievement('telhado', 'stat:telhados', 'Gato de Telhado', 'Suba em {n} telhados diferentes', listOf_0([new Long(3, 0), new Long(10, 0), new Long(20, 0), new Long(35, 0), new Long(50, 0), new Long(65, 0)]), 10), new Achievement('andarilho', 'stat:metros', 'Perna pra que Te Quero', 'Ande {n} metros', listOf_0([new Long(500, 0), new Long(2000, 0), new Long(5000, 0), new Long(15000, 0), new Long(40000, 0), new Long(100000, 0)]), 5), new Achievement('bairros', 'stat:bairros', 'Turista', 'Conhe\xE7a {n} bairros', listOf_0([new Long(2, 0), new Long(4, 0), new Long(6, 0), new Long(8, 0)]), 20), new Achievement('noite', 'stat:noite', 'Coruja', 'Derrote {n} inimigos \xE0 noite', this.kills_1, 5), new Achievement('poderes', 'stat:poderes', 'Superpoderoso', 'Use poderes {n} vezes', listOf_0([new Long(10, 0), new Long(40, 0), new Long(100, 0), new Long(250, 0), new Long(500, 0), new Long(1000, 0)]), 5), new Achievement('moedas', 'stat:moedas', 'Porquinho Cheio', 'Junte {n} moedas no total', listOf_0([new Long(100, 0), new Long(500, 0), new Long(1500, 0), new Long(5000, 0), new Long(15000, 0), new Long(50000, 0)]), 10), new Achievement('hordas', 'stat:hordas', 'Segura a Fila', 'Sobreviva a {n} {horda|hordas}', this.few_1, 15), new Achievement('esquiva', 'stat:esquivas', 'Liso que Nem Quiabo', 'Escape de {n} golpes esquivando', listOf_0([new Long(5, 0), new Long(25, 0), new Long(60, 0), new Long(150, 0), new Long(400, 0), new Long(900, 0)]), 5)]);
  var tmp_6 = this;
  // Inline function 'kotlin.collections.map' call
  var this_6 = this.weapons_1;
  // Inline function 'kotlin.collections.mapTo' call
  var destination_7 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_6, 10));
  var _iterator__ex2g4s_7 = this_6.iterator_jk1svi_k$();
  while (_iterator__ex2g4s_7.hasNext_bitz1p_k$()) {
    var item_1 = _iterator__ex2g4s_7.next_20eer_k$();
    var tmp$ret$26 = new Achievement('com_' + item_1.id_1, 'kill:' + item_1.id_1, 'Mestre: ' + item_1.name_1, 'Derrote {n} com ' + item_1.name_1, listOf_0([new Long(5, 0), new Long(25, 0), new Long(75, 0), new Long(200, 0), new Long(500, 0), new Long(1000, 0)]), 5);
    destination_7.add_utx5q5_k$(tmp$ret$26);
  }
  tmp_6.achievements_1 = plus(this.baseAchievements_1, destination_7);
  var tmp_7 = this;
  // Inline function 'kotlin.collections.associateBy' call
  var this_7 = this.achievements_1;
  var capacity_4 = coerceAtLeast(mapCapacity(collectionSizeOrDefault(this_7, 10)), 16);
  // Inline function 'kotlin.collections.associateByTo' call
  var destination_8 = LinkedHashMap_init_$Create$_0(capacity_4);
  var _iterator__ex2g4s_8 = this_7.iterator_jk1svi_k$();
  while (_iterator__ex2g4s_8.hasNext_bitz1p_k$()) {
    var element_5 = _iterator__ex2g4s_8.next_20eer_k$();
    var tmp$ret$29 = element_5.id_1;
    destination_8.put_4fpzoq_k$(tmp$ret$29, element_5);
  }
  tmp_7.achievementById_1 = destination_8;
}
protoOf(Catalog).achievementTarget_x7nshg_k$ = function (a, tier) {
  if (tier < a.steps_1.get_size_woubt6_k$())
    return a.steps_1.get_c1px32_k$(tier);
  if (a.id_1 === 'bairros' || a.id_1 === 'inventor' || a.id_1 === 'telhado' || a.id_1 === 'estilo')
    return new Long(-1, 2147483647);
  var v = last(a.steps_1);
  // Inline function 'kotlin.comparisons.minOf' call
  var a_0 = (tier - a.steps_1.get_size_woubt6_k$() | 0) + 1 | 0;
  // Inline function 'kotlin.repeat' call
  var times = Math.min(a_0, 40);
  var inductionVariable = 0;
  if (inductionVariable < times)
    do {
      var index = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      // Inline function 'kotlin.Long.times' call
      var this_0 = v;
      v = multiply(this_0, fromInt(2));
    }
     while (inductionVariable < times);
  return v;
};
protoOf(Catalog).achievementReward_lottnu_k$ = function (a, tier) {
  var tmp0 = fromInt(a.reward_1);
  // Inline function 'kotlin.Long.times' call
  var other = tier + 1 | 0;
  var tmp$ret$0 = multiply(tmp0, fromInt(other));
  return coerceAtMost(tmp$ret$0, new Long(5000, 0));
};
protoOf(Catalog).toJson_edh1bx_k$ = function () {
  return json(Catalog$toJson$lambda);
};
var Catalog_instance;
function Catalog_getInstance() {
  if (Catalog_instance == null)
    new Catalog();
  return Catalog_instance;
}
function WeaponKind_MELEE_getInstance() {
  WeaponKind_initEntries();
  return WeaponKind_MELEE_instance;
}
function WeaponKind_SPIN_getInstance() {
  WeaponKind_initEntries();
  return WeaponKind_SPIN_instance;
}
function WeaponKind_SHOT_getInstance() {
  WeaponKind_initEntries();
  return WeaponKind_SHOT_instance;
}
function WeaponKind_LOB_getInstance() {
  WeaponKind_initEntries();
  return WeaponKind_LOB_instance;
}
function WeaponKind_BEAM_getInstance() {
  WeaponKind_initEntries();
  return WeaponKind_BEAM_instance;
}
function WeaponKind_SPREAD_getInstance() {
  WeaponKind_initEntries();
  return WeaponKind_SPREAD_instance;
}
function WeaponKind_BOOMERANG_getInstance() {
  WeaponKind_initEntries();
  return WeaponKind_BOOMERANG_instance;
}
function Effect_NONE_getInstance() {
  Effect_initEntries();
  return Effect_NONE_instance;
}
function Effect_FIRE_getInstance() {
  Effect_initEntries();
  return Effect_FIRE_instance;
}
function Effect_ICE_getInstance() {
  Effect_initEntries();
  return Effect_ICE_instance;
}
function Effect_SHOCK_getInstance() {
  Effect_initEntries();
  return Effect_SHOCK_instance;
}
function Effect_GOO_getInstance() {
  Effect_initEntries();
  return Effect_GOO_instance;
}
function Brain_WALKER_getInstance() {
  Brain_initEntries();
  return Brain_WALKER_instance;
}
function Brain_RUNNER_getInstance() {
  Brain_initEntries();
  return Brain_RUNNER_instance;
}
function Brain_TANK_getInstance() {
  Brain_initEntries();
  return Brain_TANK_instance;
}
function Brain_CHARGER_getInstance() {
  Brain_initEntries();
  return Brain_CHARGER_instance;
}
function Brain_FLYER_getInstance() {
  Brain_initEntries();
  return Brain_FLYER_instance;
}
function Brain_BOMBER_getInstance() {
  Brain_initEntries();
  return Brain_BOMBER_instance;
}
function Brain_SHOOTER_getInstance() {
  Brain_initEntries();
  return Brain_SHOOTER_instance;
}
function Brain_SPLITTER_getInstance() {
  Brain_initEntries();
  return Brain_SPLITTER_instance;
}
function Brain_BOSS_getInstance() {
  Brain_initEntries();
  return Brain_BOSS_instance;
}
function District(id, name, x, y, delta, houses, floors, trees, styles, flora, props) {
  this.id_1 = id;
  this.name_1 = name;
  this.x_1 = x;
  this.y_1 = y;
  this.delta_1 = delta;
  this.houses_1 = houses;
  this.floors_1 = floors;
  this.trees_1 = trees;
  this.styles_1 = styles;
  this.flora_1 = flora;
  this.props_1 = props;
}
function Building(id, district, x, y, w, d, h, style, ladderX, variant) {
  this.id_1 = id;
  this.district_1 = district;
  this.x_1 = x;
  this.y_1 = y;
  this.w_1 = w;
  this.d_1 = d;
  this.h_1 = h;
  this.style_1 = style;
  this.ladderX_1 = ladderX;
  this.variant_1 = variant;
}
function Thing(kind, x, y, variant, scale) {
  this.kind_1 = kind;
  this.x_1 = x;
  this.y_1 = y;
  this.variant_1 = variant;
  this.scale_1 = scale;
}
function Chest(id, x, y, z, kind, level) {
  this.id_1 = id;
  this.x_1 = x;
  this.y_1 = y;
  this.z_1 = z;
  this.kind_1 = kind;
  this.level_1 = level;
}
function Base(id, x, y, name, npc) {
  this.id_1 = id;
  this.x_1 = x;
  this.y_1 = y;
  this.name_1 = name;
  this.npc_1 = npc;
}
function Field(x, y, w, h) {
  this.x_1 = x;
  this.y_1 = y;
  this.w_1 = w;
  this.h_1 = h;
}
var Move_WALK_instance;
var Move_LADDER_instance;
var Move_DROP_instance;
var Move_entriesInitialized;
function Move_initEntries() {
  if (Move_entriesInitialized)
    return Unit_instance;
  Move_entriesInitialized = true;
  Move_WALK_instance = new Move('WALK', 0);
  Move_LADDER_instance = new Move('LADDER', 1);
  Move_DROP_instance = new Move('DROP', 2);
}
function Move(name, ordinal) {
  Enum.call(this, name, ordinal);
}
function Waypoint(x, y, z, move, level) {
  this.x_1 = x;
  this.y_1 = y;
  this.z_1 = z;
  this.move_1 = move;
  this.level_1 = level;
}
function ci($this, x, y) {
  var c = numberToInt(x / 50);
  var r = numberToInt(y / 50);
  return x < 0 || y < 0 || c >= $this.cols_1 || r >= $this.rows_1 ? -1 : imul_0(r, $this.cols_1) + c | 0;
}
function hash_0($this, x, y, s) {
  var h = (imul_0(x, 374761393) + imul_0(y, 668265263) | 0) + imul_0(s, 1274126177) | 0;
  h = imul_0(h ^ (h >>> 13 | 0), 1274126177);
  return ((h ^ (h >>> 16 | 0)) & 2147483647) / 2.147483647E9;
}
function stamp($this, x, y, r, f) {
  var n = numberToInt(r / 50) + 1 | 0;
  var c0 = numberToInt(x / 50);
  var r0 = numberToInt(y / 50);
  var inductionVariable = r0 - n | 0;
  var last = r0 + n | 0;
  if (inductionVariable <= last)
    do {
      var r1 = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var inductionVariable_0 = c0 - n | 0;
      var last_0 = c0 + n | 0;
      if (inductionVariable_0 <= last_0)
        do {
          var c1 = inductionVariable_0;
          inductionVariable_0 = inductionVariable_0 + 1 | 0;
          var tmp;
          if ((0 <= r1 ? r1 < $this.rows_1 : false) && (0 <= c1 ? c1 < $this.cols_1 : false)) {
            var tmp0 = (c1 + 0.5) * 50 - x;
            // Inline function 'kotlin.math.hypot' call
            var y_0 = (r1 + 0.5) * 50 - y;
            tmp = hypot(tmp0, y_0) <= r;
          } else {
            tmp = false;
          }
          if (tmp)
            f(imul_0(r1, $this.cols_1) + c1 | 0);
        }
         while (!(c1 === last_0));
    }
     while (!(r1 === last));
}
function rect($this, x1, y1, x2, y2, f) {
  // Inline function 'kotlin.math.max' call
  var b = numberToInt(y1 / 50);
  var inductionVariable = Math.max(0, b);
  var tmp0 = $this.rows_1 - 1 | 0;
  // Inline function 'kotlin.math.min' call
  var b_0 = numberToInt((y2 - 0.01) / 50);
  var last = Math.min(tmp0, b_0);
  if (inductionVariable <= last)
    do {
      var r = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      // Inline function 'kotlin.math.max' call
      var b_1 = numberToInt(x1 / 50);
      var inductionVariable_0 = Math.max(0, b_1);
      var tmp0_0 = $this.cols_1 - 1 | 0;
      // Inline function 'kotlin.math.min' call
      var b_2 = numberToInt((x2 - 0.01) / 50);
      var last_0 = Math.min(tmp0_0, b_2);
      if (inductionVariable_0 <= last_0)
        do {
          var c = inductionVariable_0;
          inductionVariable_0 = inductionVariable_0 + 1 | 0;
          f(imul_0(r, $this.cols_1) + c | 0);
        }
         while (!(c === last_0));
    }
     while (!(r === last));
}
function line($this, x1, y1, x2, y2, wob, s) {
  var tmp0 = x2 - x1;
  // Inline function 'kotlin.math.hypot' call
  var y = y2 - y1;
  var len = hypot(tmp0, y);
  // Inline function 'kotlin.math.max' call
  var b = numberToInt(len / 150);
  var n = Math.max(3, b);
  var nx = -(y2 - y1) / len;
  var ny = (x2 - x1) / len;
  // Inline function 'kotlin.collections.map' call
  var this_0 = numberRangeToNumber(0, n);
  // Inline function 'kotlin.collections.mapTo' call
  var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
  var inductionVariable = this_0.first_1;
  var last = this_0.last_1;
  if (inductionVariable <= last)
    do {
      var item = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var t = item / n;
      // Inline function 'kotlin.math.min' call
      var b_0 = 1 - t;
      // Inline function 'kotlin.math.min' call
      var b_1 = Math.min(t, b_0) * 5;
      var fade = Math.min(1.0, b_1);
      var o = (($this.noise_unwkus_k$(t * len, s * 77.0, 900.0, s) - 0.5) * 2 + ($this.noise_unwkus_k$(t * len, s * 31.0, 330.0, s + 9 | 0) - 0.5) * 0.5) * wob * fade;
      // Inline function 'kotlin.doubleArrayOf' call
      var tmp$ret$4 = new Float64Array([x1 + (x2 - x1) * t + nx * o, y1 + (y2 - y1) * t + ny * o]);
      destination.add_utx5q5_k$(tmp$ret$4);
    }
     while (!(item === last));
  return destination;
}
function chest($this, x, y, z, kind, level) {
  var tmp0 = $this.chests_1;
  // Inline function 'kotlin.collections.plusAssign' call
  var element = new Chest($this.chests_1.get_size_woubt6_k$(), x, y, z, kind, level);
  tmp0.add_utx5q5_k$(element);
}
function push($this, i) {
  var _unary__edvuaz = $this.size_1;
  $this.size_1 = _unary__edvuaz + 1 | 0;
  var c = _unary__edvuaz;
  $this.open_1[c] = i;
  $l$loop: while (c > 0) {
    var p = (c - 1 | 0) / 2 | 0;
    if ($this.f_1[$this.open_1[p]] <= $this.f_1[$this.open_1[c]])
      break $l$loop;
    var t = $this.open_1[p];
    $this.open_1[p] = $this.open_1[c];
    $this.open_1[c] = t;
    c = p;
  }
}
function pop($this) {
  var top = $this.open_1[0];
  $this.size_1 = $this.size_1 - 1 | 0;
  $this.open_1[0] = $this.open_1[$this.size_1];
  var c = 0;
  $l$loop: while (true) {
    var m = c;
    var l = imul_0(2, c) + 1 | 0;
    if (l < $this.size_1 && $this.f_1[$this.open_1[l]] < $this.f_1[$this.open_1[m]])
      m = l;
    if ((l + 1 | 0) < $this.size_1 && $this.f_1[$this.open_1[l + 1 | 0]] < $this.f_1[$this.open_1[m]])
      m = l + 1 | 0;
    if (m === c)
      break $l$loop;
    var t = $this.open_1[m];
    $this.open_1[m] = $this.open_1[c];
    $this.open_1[c] = t;
    c = m;
  }
  return top;
}
function CityMap$post$lambda(this$0) {
  return function (it) {
    this$0.blocked_1[it] = true;
    return Unit_instance;
  };
}
function CityMap$lambda(this$0) {
  return function (it) {
    this$0.ground_1[it] = 2;
    return Unit_instance;
  };
}
function CityMap$lambda_0(this$0) {
  return function (it) {
    this$0.ground_1[it] = toByte(this$0.ground_1[it] === 2 || this$0.ground_1[it] === 6 ? 6 : 1);
    return Unit_instance;
  };
}
function CityMap$lambda_1(this$0) {
  return function (it) {
    this$0.ground_1[it] = 4;
    return Unit_instance;
  };
}
function CityMap$lambda_2(this$0) {
  return function (it) {
    var tmp;
    if (!(this$0.ground_1[it] === 2)) {
      this$0.ground_1[it] = 4;
      tmp = Unit_instance;
    }
    return Unit_instance;
  };
}
function CityMap$lambda_3(this$0) {
  return function (it) {
    this$0.blocked_1[it] = true;
    return Unit_instance;
  };
}
function CityMap$lambda_4(this$0, $ok) {
  return function (it) {
    var tmp;
    if (!(this$0.ground_1[it] === 0)) {
      $ok._v = false;
      tmp = Unit_instance;
    }
    return Unit_instance;
  };
}
function CityMap$lambda_5(this$0) {
  return function (it) {
    this$0.ground_1[it] = 3;
    return Unit_instance;
  };
}
function _init_$post(r, this$0, px, py, v) {
  if (r.nextInt_kn2qxo_k$(100) < 16)
    return Unit_instance;
  var tmp0 = this$0.things_1;
  // Inline function 'kotlin.collections.plusAssign' call
  var element = new Thing('cerca', px, py, v, 1.0);
  tmp0.add_utx5q5_k$(element);
  var tmp = px + 1;
  var tmp_0 = py - 40;
  var tmp_1 = px + (v === 0 ? 99 : 49);
  var tmp_2 = py + (v === 0 ? 1 : 59);
  rect(this$0, tmp, tmp_0, tmp_1, tmp_2, CityMap$post$lambda(this$0));
}
function CityMap$lambda_6(this$0, $ok) {
  return function (it) {
    var tmp;
    if (!(this$0.ground_1[it] === 0) && !(this$0.ground_1[it] === 5) || this$0.blocked_1[it]) {
      $ok._v = false;
      tmp = Unit_instance;
    }
    return Unit_instance;
  };
}
function CityMap$lambda_7(this$0, $road) {
  return function (it) {
    var tmp;
    if (this$0.ground_1[it] === 1 || this$0.ground_1[it] === 4) {
      $road._v = true;
      tmp = Unit_instance;
    }
    return Unit_instance;
  };
}
function CityMap$lambda_8(this$0) {
  return function (it) {
    this$0.blocked_1[it] = true;
    return Unit_instance;
  };
}
function CityMap$lambda_9(this$0, $ok) {
  return function (it) {
    var tmp;
    if (!(this$0.ground_1[it] === 0) || this$0.blocked_1[it]) {
      $ok._v = false;
      tmp = Unit_instance;
    }
    return Unit_instance;
  };
}
function CityMap$lambda_10(this$0) {
  return function (it) {
    this$0.ground_1[it] = 4;
    return Unit_instance;
  };
}
function CityMap$lambda_11(this$0) {
  return function (it) {
    this$0.blocked_1[it] = true;
    return Unit_instance;
  };
}
function CityMap$lambda_12(this$0) {
  return function (it) {
    this$0.blocked_1[it] = true;
    return Unit_instance;
  };
}
function CityMap$lambda_13(this$0) {
  return function (it) {
    this$0.blocked_1[it] = true;
    return Unit_instance;
  };
}
function CityMap$lambda_14(this$0) {
  return function (it) {
    this$0.blocked_1[it] = true;
    return Unit_instance;
  };
}
function CityMap$lambda_15(this$0) {
  return function (it) {
    this$0.blocked_1[it] = true;
    return Unit_instance;
  };
}
function CityMap$lambda_16(this$0) {
  return function (it) {
    this$0.blocked_1[it] = true;
    return Unit_instance;
  };
}
function CityMap$lambda_17(this$0) {
  return function (it) {
    this$0.blocked_1[it] = true;
    return Unit_instance;
  };
}
function CityMap$lambda_18(this$0) {
  return function (it) {
    this$0.blocked_1[it] = true;
    return Unit_instance;
  };
}
function CityMap$lambda_19(this$0) {
  return function (it) {
    this$0.blocked_1[it] = false;
    return Unit_instance;
  };
}
function CityMap$lambda_20(this$0) {
  return function (it) {
    this$0.blocked_1[it] = true;
    return Unit_instance;
  };
}
function CityMap$lambda_21(this$0) {
  return function (it) {
    this$0.blocked_1[it] = true;
    return Unit_instance;
  };
}
function CityMap$toJson$lambda$lambda($this$arr, it) {
  $this$arr.obj_rq38ps_k$(CityMap$toJson$lambda$lambda$lambda(it));
  return Unit_instance;
}
function CityMap$toJson$lambda$lambda$lambda($it) {
  return function ($this$obj) {
    $this$obj.n_vexftd_k$('id', $it.id_1);
    $this$obj.s_phix99_k$('name', $it.name_1);
    $this$obj.n_vexftd_k$('x', $it.x_1);
    $this$obj.n_vexftd_k$('y', $it.y_1);
    return Unit_instance;
  };
}
function CityMap$toJson$lambda$lambda_0($this$arr, p) {
  $this$arr.list_w2plax_k$(CityMap$toJson$lambda$lambda$lambda_0(p));
  return Unit_instance;
}
function CityMap$toJson$lambda$lambda$lambda_0($p) {
  return function ($this$list) {
    // Inline function 'kotlin.collections.forEach' call
    var _iterator__ex2g4s = $p.iterator_jk1svi_k$();
    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
      var element = _iterator__ex2g4s.next_20eer_k$();
      $this$list.v_cw3zr9_k$(numberToInt(element[0]));
      $this$list.v_cw3zr9_k$(numberToInt(element[1]));
    }
    return Unit_instance;
  };
}
function CityMap$toJson$lambda$lambda_1(this$0) {
  return function ($this$list) {
    // Inline function 'kotlin.collections.forEach' call
    var _iterator__ex2g4s = this$0.river_1.iterator_jk1svi_k$();
    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
      var element = _iterator__ex2g4s.next_20eer_k$();
      $this$list.v_cw3zr9_k$(numberToInt(element[0]));
      $this$list.v_cw3zr9_k$(numberToInt(element[1]));
    }
    return Unit_instance;
  };
}
function CityMap$toJson$lambda$lambda_2(this$0) {
  return function ($this$list) {
    // Inline function 'kotlin.collections.forEach' call
    var _iterator__ex2g4s = this$0.shore_1.iterator_jk1svi_k$();
    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
      var element = _iterator__ex2g4s.next_20eer_k$();
      $this$list.v_cw3zr9_k$(numberToInt(element[0]));
      $this$list.v_cw3zr9_k$(numberToInt(element[1]));
    }
    return Unit_instance;
  };
}
function CityMap$toJson$lambda$lambda_3($this$arr, it) {
  $this$arr.list_w2plax_k$(CityMap$toJson$lambda$lambda$lambda_1(it));
  return Unit_instance;
}
function CityMap$toJson$lambda$lambda$lambda_1($it) {
  return function ($this$list) {
    $this$list.v_cw3zr9_k$($it.x_1);
    $this$list.v_cw3zr9_k$($it.y_1);
    $this$list.v_cw3zr9_k$($it.w_1);
    $this$list.v_cw3zr9_k$($it.h_1);
    return Unit_instance;
  };
}
function CityMap$toJson$lambda$lambda_4($this$arr, b) {
  $this$arr.obj_rq38ps_k$(CityMap$toJson$lambda$lambda$lambda_2(b));
  return Unit_instance;
}
function CityMap$toJson$lambda$lambda$lambda_2($b) {
  return function ($this$obj) {
    $this$obj.n_vexftd_k$('id', $b.id_1);
    $this$obj.n_vexftd_k$('d', $b.district_1);
    $this$obj.n_vexftd_k$('x', $b.x_1);
    $this$obj.n_vexftd_k$('y', $b.y_1);
    $this$obj.n_vexftd_k$('w', $b.w_1);
    $this$obj.n_vexftd_k$('dep', $b.d_1);
    $this$obj.n_vexftd_k$('h', $b.h_1);
    $this$obj.s_phix99_k$('st', $b.style_1);
    $this$obj.n_vexftd_k$('lx', $b.ladderX_1);
    $this$obj.n_vexftd_k$('v', $b.variant_1);
    return Unit_instance;
  };
}
function CityMap$toJson$lambda$lambda_5($this$arr, it) {
  $this$arr.v_il49ys_k$(it);
  return Unit_instance;
}
function CityMap$toJson$lambda$lambda$lambda_3($ix, $it) {
  return function ($this$list) {
    $this$list.v_cw3zr9_k$(getValue($ix, $it.kind_1));
    $this$list.v_cw3zr9_k$(numberToInt($it.x_1));
    $this$list.v_cw3zr9_k$(numberToInt($it.y_1));
    $this$list.v_cw3zr9_k$($it.variant_1);
    $this$list.v_cw3zr9_k$($it.scale_1);
    return Unit_instance;
  };
}
function CityMap$toJson$lambda$lambda_6($ix) {
  return function ($this$arr, it) {
    $this$arr.list_w2plax_k$(CityMap$toJson$lambda$lambda$lambda_3($ix, it));
    return Unit_instance;
  };
}
function CityMap$toJson$lambda$lambda_7($this$arr, it) {
  $this$arr.list_w2plax_k$(CityMap$toJson$lambda$lambda$lambda_4(it));
  return Unit_instance;
}
function CityMap$toJson$lambda$lambda$lambda_4($it) {
  return function ($this$list) {
    $this$list.v_il49ys_k$($it.kind_1);
    $this$list.v_cw3zr9_k$($it.x_1);
    $this$list.v_cw3zr9_k$($it.y_1);
    return Unit_instance;
  };
}
function CityMap$toJson$lambda$lambda_8($this$arr, it) {
  $this$arr.list_w2plax_k$(CityMap$toJson$lambda$lambda$lambda_5(it));
  return Unit_instance;
}
function CityMap$toJson$lambda$lambda$lambda_5($it) {
  return function ($this$list) {
    $this$list.v_cw3zr9_k$(numberToInt($it.x_1));
    $this$list.v_cw3zr9_k$(numberToInt($it.y_1));
    $this$list.v_cw3zr9_k$(numberToInt($it.z_1));
    $this$list.v_il49ys_k$($it.kind_1);
    return Unit_instance;
  };
}
function CityMap$toJson$lambda$lambda_9($this$arr, it) {
  $this$arr.obj_rq38ps_k$(CityMap$toJson$lambda$lambda$lambda_6(it));
  return Unit_instance;
}
function CityMap$toJson$lambda$lambda$lambda_6($it) {
  return function ($this$obj) {
    $this$obj.n_vexftd_k$('id', $it.id_1);
    $this$obj.n_vexftd_k$('x', $it.x_1);
    $this$obj.n_vexftd_k$('y', $it.y_1);
    $this$obj.s_phix99_k$('name', $it.name_1);
    $this$obj.s_phix99_k$('npc', $it.npc_1);
    return Unit_instance;
  };
}
function CityMap$toJson$lambda(this$0) {
  return function ($this$json) {
    $this$json.n_vexftd_k$('w', 24000);
    $this$json.n_vexftd_k$('h', 20000);
    $this$json.n_vexftd_k$('cell', 50);
    $this$json.arr_ykja2b_k$('districts', this$0.districts_1, CityMap$toJson$lambda$lambda);
    var sb = StringBuilder_init_$Create$_0();
    var inductionVariable = 0;
    var tmp;
    if (inductionVariable < 100) {
      do {
        var q = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var inductionVariable_0 = 0;
        if (inductionVariable_0 < 120)
          do {
            var c = inductionVariable_0;
            inductionVariable_0 = inductionVariable_0 + 1 | 0;
            sb.append_uppzia_k$(this$0.districtAt_cjcich_k$(c * 200.0 + 100, q * 200.0 + 100));
          }
           while (inductionVariable_0 < 120);
      }
       while (inductionVariable < 100);
      tmp = Unit_instance;
    }
    $this$json.s_phix99_k$('regions', sb.toString());
    var gs = StringBuilder_init_$Create$_0();
    var progression = step(until(0, this$0.rows_1), 2);
    var inductionVariable_1 = progression.first_1;
    var last = progression.last_1;
    var step_0 = progression.step_1;
    var tmp_0;
    if (step_0 > 0 && inductionVariable_1 <= last || (step_0 < 0 && last <= inductionVariable_1)) {
      do {
        var q_0 = inductionVariable_1;
        inductionVariable_1 = inductionVariable_1 + step_0 | 0;
        var progression_0 = step(until(0, this$0.cols_1), 2);
        var inductionVariable_2 = progression_0.first_1;
        var last_0 = progression_0.last_1;
        var step_1 = progression_0.step_1;
        if (step_1 > 0 && inductionVariable_2 <= last_0 || (step_1 < 0 && last_0 <= inductionVariable_2))
          do {
            var c_0 = inductionVariable_2;
            inductionVariable_2 = inductionVariable_2 + step_1 | 0;
            gs.append_uppzia_k$(this$0.ground_1[imul_0(q_0, this$0.cols_1) + c_0 | 0]);
          }
           while (!(c_0 === last_0));
      }
       while (!(q_0 === last));
      tmp_0 = Unit_instance;
    }
    $this$json.s_phix99_k$('ground', gs.toString());
    $this$json.arr_ykja2b_k$('roads', this$0.roads_1, CityMap$toJson$lambda$lambda_0);
    $this$json.key_2cdf3v_k$('river');
    $this$json.list_w2plax_k$(CityMap$toJson$lambda$lambda_1(this$0));
    $this$json.key_2cdf3v_k$('shore');
    $this$json.list_w2plax_k$(CityMap$toJson$lambda$lambda_2(this$0));
    $this$json.arr_ykja2b_k$('fields', this$0.fields_1, CityMap$toJson$lambda$lambda_3);
    $this$json.arr_ykja2b_k$('buildings', this$0.buildings_1, CityMap$toJson$lambda$lambda_4);
    // Inline function 'kotlin.collections.map' call
    var this_0 = this$0.things_1;
    // Inline function 'kotlin.collections.mapTo' call
    var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
    var _iterator__ex2g4s = this_0.iterator_jk1svi_k$();
    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
      var item = _iterator__ex2g4s.next_20eer_k$();
      var tmp$ret$2 = item.kind_1;
      destination.add_utx5q5_k$(tmp$ret$2);
    }
    var kinds = distinct(destination);
    $this$json.arr_ykja2b_k$('kinds', kinds, CityMap$toJson$lambda$lambda_5);
    // Inline function 'kotlin.collections.associate' call
    var this_1 = withIndex(kinds);
    var capacity = coerceAtLeast(mapCapacity(collectionSizeOrDefault(this_1, 10)), 16);
    // Inline function 'kotlin.collections.associateTo' call
    var destination_0 = LinkedHashMap_init_$Create$_0(capacity);
    var _iterator__ex2g4s_0 = this_1.iterator_jk1svi_k$();
    while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
      var element = _iterator__ex2g4s_0.next_20eer_k$();
      // Inline function 'kotlin.collections.plusAssign' call
      var pair = to(element.value_1, element.index_1);
      destination_0.put_4fpzoq_k$(pair.first_1, pair.second_1);
    }
    var ix = destination_0;
    $this$json.arr_ykja2b_k$('things', this$0.things_1, CityMap$toJson$lambda$lambda_6(ix));
    $this$json.arr_ykja2b_k$('landmarks', this$0.landmarks_1, CityMap$toJson$lambda$lambda_7);
    $this$json.arr_ykja2b_k$('chests', this$0.chests_1, CityMap$toJson$lambda$lambda_8);
    $this$json.arr_ykja2b_k$('bases', this$0.bases_1, CityMap$toJson$lambda$lambda_9);
    return Unit_instance;
  };
}
function CityMap(seed) {
  seed = seed === VOID ? 2026 : seed;
  this.width_1 = 24000;
  this.height_1 = 20000;
  this.cols_1 = 480;
  this.rows_1 = 400;
  this.districts_1 = listOf_0([new District(0, 'Vila Panela', 9000.0, 14600.0, 0, 16, numberRangeToNumber(1, 2), 0.34, listOf_0(['casa', 'casa', 'celeiro']), listOf_0(['redonda', 'cipreste', 'redonda', 'arbusto']), listOf_0(['poste', 'placa', 'banco', 'barril', 'carroca'])), new District(1, 'Feira Livre', 15000.0, 14600.0, 0, 14, numberRangeToNumber(1, 2), 0.24, listOf_0(['barraca', 'casa', 'loja']), listOf_0(['redonda', 'arbusto', 'cipreste']), listOf_0(['caixote', 'barril', 'carroca', 'poste', 'placa'])), new District(2, 'Centro Frito', 9000.0, 5200.0, 2, 30, numberRangeToNumber(2, 3), 0.12, listOf_0(['predio', 'predio', 'loja']), listOf_0(['redonda', 'seca', 'arbusto']), listOf_0(['carro', 'poste', 'hidrante', 'banco', 'placa'])), new District(3, 'Praia do Caldo', 3000.0, 14300.0, 2, 9, numberRangeToNumber(1, 2), 0.16, listOf_0(['quiosque', 'casa']), listOf_0(['coqueiro', 'coqueiro', 'arbusto']), listOf_0(['guardasol', 'prancha', 'barril', 'placa'])), new District(4, 'Parque Abacaxi', 21000.0, 14600.0, 3, 10, numberRangeToNumber(1, 2), 0.28, listOf_0(['tenda', 'loja']), listOf_0(['cerejeira', 'redonda', 'arbusto']), listOf_0(['poste', 'banco', 'caixote', 'placa'])), new District(5, 'Morro do Queijo', 3000.0, 5000.0, 4, 11, numberRangeToNumber(1, 2), 0.56, listOf_0(['casa', 'celeiro']), listOf_0(['redonda', 'pinheiro', 'cipreste', 'pinheiro']), listOf_0(['barril', 'tora', 'carroca', 'placa'])), new District(6, 'Shopping Mofo', 15000.0, 5200.0, 5, 16, numberRangeToNumber(1, 3), 0.42, listOf_0(['loja', 'predio']), listOf_0(['salgueiro', 'cogumelao', 'arbusto', 'seca']), listOf_0(['carro', 'caixote', 'hidrante', 'tambor'])), new District(7, 'F\xE1brica Gororoba', 21000.0, 5200.0, 6, 20, numberRangeToNumber(1, 3), 0.14, listOf_0(['fabrica', 'fabrica', 'predio']), listOf_0(['seca', 'seca', 'arbusto']), listOf_0(['tambor', 'cano', 'caixote', 'poste']))]);
  this.ground_1 = new Int8Array(imul_0(this.cols_1, this.rows_1));
  this.blocked_1 = booleanArray(imul_0(this.cols_1, this.rows_1));
  this.buildings_1 = ArrayList_init_$Create$();
  this.things_1 = ArrayList_init_$Create$();
  this.chests_1 = ArrayList_init_$Create$();
  this.bases_1 = ArrayList_init_$Create$();
  this.roads_1 = ArrayList_init_$Create$();
  this.fields_1 = ArrayList_init_$Create$();
  this.landmarks_1 = ArrayList_init_$Create$();
  this.spots_1 = ArrayList_init_$Create$();
  var r = Random_0(seed);
  var npcs = listOf_0(['marmita', 'linha', 'bipe', 'parafuso', 'marmita', 'linha', 'bipe', 'parafuso']);
  var _iterator__ex2g4s = this.districts_1.iterator_jk1svi_k$();
  while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
    var d = _iterator__ex2g4s.next_20eer_k$();
    var tmp0 = this.bases_1;
    // Inline function 'kotlin.collections.plusAssign' call
    var element = new Base(d.id_1, d.x_1, d.y_1, 'Base ' + d.name_1, npcs.get_c1px32_k$(d.id_1));
    tmp0.add_utx5q5_k$(element);
  }
  this.river_1 = line(this, 12300.0, -200.0, 6300.0, 19000.0, 1300.0, 3);
  var tmp = this;
  // Inline function 'kotlin.collections.map' call
  var this_0 = numberRangeToNumber(0, 40);
  // Inline function 'kotlin.collections.mapTo' call
  var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
  var inductionVariable = this_0.first_1;
  var last = this_0.last_1;
  if (inductionVariable <= last)
    do {
      var item = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var x = item * 180.0;
      var tmp_0 = 17700 + (this.noise_unwkus_k$(x, 1.0, 1400.0, 8) - 0.5) * 900;
      // Inline function 'kotlin.math.max' call
      var b = x - 4300;
      var tmp_1 = Math.max(0.0, b);
      // Inline function 'kotlin.math.max' call
      var b_0 = x - 4300;
      var tmp$ret$5 = Math.max(0.0, b_0);
      // Inline function 'kotlin.doubleArrayOf' call
      var tmp$ret$3 = new Float64Array([x, tmp_0 + tmp_1 * tmp$ret$5 * 5.0E-4]);
      destination.add_utx5q5_k$(tmp$ret$3);
    }
     while (!(item === last));
  tmp.shore_1 = destination;
  var inductionVariable_0 = 0;
  var last_0 = this.river_1.get_size_woubt6_k$() - 1 | 0;
  if (inductionVariable_0 < last_0)
    do {
      var k = inductionVariable_0;
      inductionVariable_0 = inductionVariable_0 + 1 | 0;
      var a = this.river_1.get_c1px32_k$(k);
      var b_1 = this.river_1.get_c1px32_k$(k + 1 | 0);
      var inductionVariable_1 = 0;
      if (inductionVariable_1 <= 4)
        do {
          var q = inductionVariable_1;
          inductionVariable_1 = inductionVariable_1 + 1 | 0;
          var tmp_2 = a[0] + (b_1[0] - a[0]) * q / 5;
          var tmp_3 = a[1] + (b_1[1] - a[1]) * q / 5;
          stamp(this, tmp_2, tmp_3, 150.0, CityMap$lambda(this));
        }
         while (inductionVariable_1 <= 4);
    }
     while (inductionVariable_0 < last_0);
  var inductionVariable_2 = 0;
  var last_1 = this.cols_1;
  if (inductionVariable_2 < last_1)
    $l$loop: do {
      var c = inductionVariable_2;
      inductionVariable_2 = inductionVariable_2 + 1 | 0;
      var x_0 = (c + 0.5) * 50;
      if (x_0 > 7100)
        break $l$loop;
      // Inline function 'kotlin.math.min' call
      var b_2 = numberToInt(x_0 / 180);
      var k_0 = Math.min(39, b_2);
      var sy = this.shore_1.get_c1px32_k$(k_0)[1] + (this.shore_1.get_c1px32_k$(k_0 + 1 | 0)[1] - this.shore_1.get_c1px32_k$(k_0)[1]) * (x_0 / 180 - k_0);
      var inductionVariable_3 = 0;
      var last_2 = this.rows_1;
      if (inductionVariable_3 < last_2)
        do {
          var q_0 = inductionVariable_3;
          inductionVariable_3 = inductionVariable_3 + 1 | 0;
          var y = (q_0 + 0.5) * 50;
          if (y > sy) {
            this.ground_1[imul_0(q_0, this.cols_1) + c | 0] = 2;
          } else if (y > sy - 650 && this.ground_1[imul_0(q_0, this.cols_1) + c | 0] === 0) {
            this.ground_1[imul_0(q_0, this.cols_1) + c | 0] = 5;
          }
        }
         while (inductionVariable_3 < last_2);
    }
     while (inductionVariable_2 < last_1);
  var links = listOf_0([to(0, 1), to(1, 4), to(0, 2), to(0, 3), to(2, 6), to(1, 6), to(5, 2), to(6, 7), to(3, 5), to(4, 7)]);
  // Inline function 'kotlin.collections.forEachIndexed' call
  var index = 0;
  var _iterator__ex2g4s_0 = links.iterator_jk1svi_k$();
  while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
    var item_0 = _iterator__ex2g4s_0.next_20eer_k$();
    var _unary__edvuaz = index;
    index = _unary__edvuaz + 1 | 0;
    var i = checkIndexOverflow(_unary__edvuaz);
    var a_0 = item_0.component1_7eebsc_k$();
    var b_3 = item_0.component2_7eebsb_k$();
    var tmp0_0 = this.roads_1;
    // Inline function 'kotlin.collections.plusAssign' call
    var element_0 = line(this, this.districts_1.get_c1px32_k$(a_0).x_1, this.districts_1.get_c1px32_k$(a_0).y_1, this.districts_1.get_c1px32_k$(b_3).x_1, this.districts_1.get_c1px32_k$(b_3).y_1, 900.0, 20 + i | 0);
    tmp0_0.add_utx5q5_k$(element_0);
  }
  var _iterator__ex2g4s_1 = this.districts_1.iterator_jk1svi_k$();
  while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
    var d_0 = _iterator__ex2g4s_1.next_20eer_k$();
    var inductionVariable_4 = 0;
    if (inductionVariable_4 < 4)
      $l$loop_0: do {
        var k_1 = inductionVariable_4;
        inductionVariable_4 = inductionVariable_4 + 1 | 0;
        var ang = imul_0(k_1, 90) + r.nextInt_ak696k_k$(20, 70) | 0;
        var rad = ang * 0.0174533;
        var len = r.nextInt_ak696k_k$(1500, 2500);
        // Inline function 'kotlin.math.cos' call
        var tmp$ret$11 = Math.cos(rad);
        var x2 = coerceIn(d_0.x_1 + tmp$ret$11 * len, 500.0, this.width_1 - 500);
        // Inline function 'kotlin.math.sin' call
        var tmp$ret$12 = Math.sin(rad);
        var y2 = coerceIn(d_0.y_1 + tmp$ret$12 * len * 1.15, 500.0, this.height_1 - 700);
        if (this.groundAt_86ncka_k$(x2, y2) === 2)
          continue $l$loop_0;
        var tmp0_1 = this.roads_1;
        // Inline function 'kotlin.collections.plusAssign' call
        var element_1 = line(this, d_0.x_1, d_0.y_1, x2, y2, 380.0, (60 + imul_0(d_0.id_1, 5) | 0) + k_1 | 0);
        tmp0_1.add_utx5q5_k$(element_1);
        var tmp0_2 = this.spots_1;
        // Inline function 'kotlin.doubleArrayOf' call
        // Inline function 'kotlin.collections.plusAssign' call
        var element_2 = new Float64Array([x2, y2]);
        tmp0_2.add_utx5q5_k$(element_2);
      }
       while (inductionVariable_4 < 4);
  }
  var _iterator__ex2g4s_2 = this.roads_1.iterator_jk1svi_k$();
  while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
    var p = _iterator__ex2g4s_2.next_20eer_k$();
    var inductionVariable_5 = 0;
    var last_3 = p.get_size_woubt6_k$() - 1 | 0;
    if (inductionVariable_5 < last_3)
      do {
        var k_2 = inductionVariable_5;
        inductionVariable_5 = inductionVariable_5 + 1 | 0;
        var a_1 = p.get_c1px32_k$(k_2);
        var b_4 = p.get_c1px32_k$(k_2 + 1 | 0);
        var inductionVariable_6 = 0;
        if (inductionVariable_6 <= 3)
          do {
            var q_1 = inductionVariable_6;
            inductionVariable_6 = inductionVariable_6 + 1 | 0;
            var x_1 = a_1[0] + (b_4[0] - a_1[0]) * q_1 / 4;
            var y_0 = a_1[1] + (b_4[1] - a_1[1]) * q_1 / 4;
            stamp(this, x_1, y_0, 92.0, CityMap$lambda_0(this));
          }
           while (inductionVariable_6 <= 3);
      }
       while (inductionVariable_5 < last_3);
  }
  var _iterator__ex2g4s_3 = this.bases_1.iterator_jk1svi_k$();
  while (_iterator__ex2g4s_3.hasNext_bitz1p_k$()) {
    var b_5 = _iterator__ex2g4s_3.next_20eer_k$();
    stamp(this, b_5.x_1, b_5.y_1, 430.0, CityMap$lambda_1(this));
  }
  var marks = listOf_0([to('arvorona', to(520, -620)), to('tendona', to(-560, -560)), to('fonte', to(0, -720)), to('farol', to(-900, 2100)), to('rodagigante', to(700, -760)), to('moinho', to(620, -640)), to('portal', to(-640, -640)), to('caldeirao', to(640, -800))]);
  // Inline function 'kotlin.collections.forEachIndexed' call
  var index_0 = 0;
  var _iterator__ex2g4s_4 = marks.iterator_jk1svi_k$();
  while (_iterator__ex2g4s_4.hasNext_bitz1p_k$()) {
    var item_1 = _iterator__ex2g4s_4.next_20eer_k$();
    var _unary__edvuaz_0 = index_0;
    index_0 = _unary__edvuaz_0 + 1 | 0;
    var i_0 = checkIndexOverflow(_unary__edvuaz_0);
    var k_3 = item_1.component1_7eebsc_k$();
    var o = item_1.component2_7eebsb_k$();
    var x_2 = this.districts_1.get_c1px32_k$(i_0).x_1 + o.first_1;
    var y_1 = this.districts_1.get_c1px32_k$(i_0).y_1 + o.second_1;
    var rr = k_3 === 'fonte' ? 150.0 : 190.0;
    stamp(this, x_2, y_1, 330.0, CityMap$lambda_2(this));
    var tmp_4 = y_1 - rr * 0.35;
    stamp(this, x_2, tmp_4, rr, CityMap$lambda_3(this));
    var tmp0_3 = this.landmarks_1;
    // Inline function 'kotlin.collections.plusAssign' call
    var element_3 = new Thing(k_3, x_2, y_1, i_0, 1.0);
    tmp0_3.add_utx5q5_k$(element_3);
  }
  var _iterator__ex2g4s_5 = listOf_0([new Triple(0, 1700, 900), new Triple(0, -2100, -1500), new Triple(1, 1500, -1500), new Triple(1, -1300, 1700), new Triple(5, 1500, 1500), new Triple(5, -700, -1900), new Triple(4, -1500, 1400), new Triple(0, 600, 2300)]).iterator_jk1svi_k$();
  $l$loop_1: while (_iterator__ex2g4s_5.hasNext_bitz1p_k$()) {
    var _destruct__k2r9zo = _iterator__ex2g4s_5.next_20eer_k$();
    var d_1 = _destruct__k2r9zo.component1_7eebsc_k$();
    var fx = _destruct__k2r9zo.component2_7eebsb_k$();
    var fy = _destruct__k2r9zo.component3_7eebsa_k$();
    var w = r.nextInt_ak696k_k$(18, 27) * 50.0;
    var h = r.nextInt_ak696k_k$(13, 19) * 50.0;
    var x_3 = numberToInt((this.districts_1.get_c1px32_k$(d_1).x_1 + fx) / 50) * 50.0;
    var y_2 = numberToInt((this.districts_1.get_c1px32_k$(d_1).y_1 + fy) / 50) * 50.0;
    var ok = {_v: true};
    var tmp_5 = x_3 - 100;
    var tmp_6 = y_2 - 100;
    var tmp_7 = x_3 + w + 100;
    var tmp_8 = y_2 + h + 100;
    rect(this, tmp_5, tmp_6, tmp_7, tmp_8, CityMap$lambda_4(this, ok));
    if (!ok._v)
      continue $l$loop_1;
    var tmp0_4 = this.fields_1;
    // Inline function 'kotlin.collections.plusAssign' call
    var element_4 = new Field(x_3, y_2, w, h);
    tmp0_4.add_utx5q5_k$(element_4);
    var tmp_9 = x_3 + w;
    var tmp_10 = y_2 + h;
    rect(this, x_3, y_2, tmp_9, tmp_10, CityMap$lambda_5(this));
    var q_2 = 0.0;
    while (q_2 < w) {
      _init_$post(r, this, x_3 + q_2, y_2 - 4, 0);
      _init_$post(r, this, x_3 + q_2, y_2 + h + 46, 0);
      q_2 = q_2 + 100;
    }
    q_2 = 0.0;
    while (q_2 < h) {
      _init_$post(r, this, x_3 - 50, y_2 + q_2 + 50, 1);
      _init_$post(r, this, x_3 + w, y_2 + q_2 + 50, 1);
      q_2 = q_2 + 100;
    }
  }
  var _iterator__ex2g4s_6 = this.districts_1.iterator_jk1svi_k$();
  while (_iterator__ex2g4s_6.hasNext_bitz1p_k$()) {
    var d_2 = _iterator__ex2g4s_6.next_20eer_k$();
    var made = 0;
    var tries = 0;
    $l$loop_5: while (true) {
      var tmp_11;
      if (made < d_2.houses_1) {
        var _unary__edvuaz_1 = tries;
        tries = _unary__edvuaz_1 + 1 | 0;
        tmp_11 = _unary__edvuaz_1 < 900;
      } else {
        tmp_11 = false;
      }
      if (!tmp_11) {
        break $l$loop_5;
      }
      var style = d_2.styles_1.get_c1px32_k$(r.nextInt_kn2qxo_k$(d_2.styles_1.get_size_woubt6_k$()));
      var fl = listOf_0(['barraca', 'quiosque', 'tenda', 'celeiro']).contains_aljjnj_k$(style) ? 1 : r.nextInt_ak696k_k$(d_2.floors_1.first_1, d_2.floors_1.last_1 + 1 | 0);
      var w_0 = r.nextInt_ak696k_k$(6, 11) * 50.0;
      var dep = r.nextInt_ak696k_k$(5, 8) * 50.0;
      var spread = 700 + 1900 * r.nextDouble_s2xvfg_k$();
      var a_2 = r.nextDouble_s2xvfg_k$() * 6.2832;
      // Inline function 'kotlin.math.cos' call
      var tmp$ret$20 = Math.cos(a_2);
      var x_4 = numberToInt((d_2.x_1 + tmp$ret$20 * spread) / 50) * 50.0;
      // Inline function 'kotlin.math.sin' call
      var tmp$ret$21 = Math.sin(a_2);
      var y_3 = numberToInt((d_2.y_1 + tmp$ret$21 * spread * 1.1) / 50) * 50.0;
      if (x_4 < 400 || y_3 < 900 || x_4 + w_0 > this.width_1 - 400 || y_3 > this.height_1 - 500)
        continue $l$loop_5;
      var ok_0 = {_v: true};
      var road = {_v: false};
      var tmp_12 = x_4 - 50;
      var tmp_13 = y_3 - dep - 100;
      var tmp_14 = x_4 + w_0 + 50;
      var tmp_15 = y_3 + 150;
      rect(this, tmp_12, tmp_13, tmp_14, tmp_15, CityMap$lambda_6(this, ok_0));
      var tmp_16;
      if (!ok_0._v) {
        tmp_16 = true;
      } else {
        var tmp0_5 = this.buildings_1;
        var tmp$ret$22;
        $l$block_0: {
          // Inline function 'kotlin.collections.any' call
          var tmp_17;
          if (isInterface(tmp0_5, Collection)) {
            tmp_17 = tmp0_5.isEmpty_y1axqb_k$();
          } else {
            tmp_17 = false;
          }
          if (tmp_17) {
            tmp$ret$22 = false;
            break $l$block_0;
          }
          var _iterator__ex2g4s_7 = tmp0_5.iterator_jk1svi_k$();
          while (_iterator__ex2g4s_7.hasNext_bitz1p_k$()) {
            var element_5 = _iterator__ex2g4s_7.next_20eer_k$();
            if (x_4 < element_5.x_1 + element_5.w_1 + 130 && x_4 + w_0 + 130 > element_5.x_1 && y_3 - dep - 330 < element_5.y_1 && y_3 + 330 > element_5.y_1 - element_5.d_1) {
              tmp$ret$22 = true;
              break $l$block_0;
            }
          }
          tmp$ret$22 = false;
        }
        tmp_16 = tmp$ret$22;
      }
      if (tmp_16)
        continue $l$loop_5;
      var tmp_18 = x_4 - 250;
      var tmp_19 = x_4 + w_0 + 250;
      var tmp_20 = y_3 + 420;
      rect(this, tmp_18, y_3, tmp_19, tmp_20, CityMap$lambda_7(this, road));
      if (!road._v && tries < 650)
        continue $l$loop_5;
      var lx = x_4 + (r.nextBoolean_nfdk1h_k$() ? 65.0 : w_0 - 65.0);
      var b_6 = new Building(this.buildings_1.get_size_woubt6_k$(), d_2.id_1, x_4, y_3, w_0, dep, 60.0 + imul_0(fl, 115), style, lx, r.nextInt_kn2qxo_k$(1000));
      // Inline function 'kotlin.collections.plusAssign' call
      this.buildings_1.add_utx5q5_k$(b_6);
      made = made + 1 | 0;
      var tmp_21 = y_3 - dep;
      var tmp_22 = x_4 + w_0;
      rect(this, x_4, tmp_21, tmp_22, y_3, CityMap$lambda_8(this));
      if (r.nextInt_kn2qxo_k$(100) < 62) {
        chest(this, x_4 + w_0 / 2 + r.nextInt_ak696k_k$(-60, 60), y_3 - dep * 0.55, b_6.h_1, 'bau', b_6.id_1 + 1 | 0);
      }
      if (r.nextInt_kn2qxo_k$(100) < 70) {
        var cx = lx < x_4 + w_0 / 2 ? x_4 + w_0 - 50 : x_4 + 50;
        chest(this, cx, y_3 + 45, 0.0, r.nextBoolean_nfdk1h_k$() ? 'lixeira' : 'caixa', 0);
      }
    }
  }
  var _iterator__ex2g4s_8 = this.districts_1.iterator_jk1svi_k$();
  while (_iterator__ex2g4s_8.hasNext_bitz1p_k$()) {
    var d_3 = _iterator__ex2g4s_8.next_20eer_k$();
    var made_0 = 0;
    var tries_0 = 0;
    $l$loop_8: while (true) {
      var tmp_23;
      if (made_0 < 5) {
        var _unary__edvuaz_2 = tries_0;
        tries_0 = _unary__edvuaz_2 + 1 | 0;
        tmp_23 = _unary__edvuaz_2 < 300;
      } else {
        tmp_23 = false;
      }
      if (!tmp_23) {
        break $l$loop_8;
      }
      var w_1 = r.nextInt_ak696k_k$(7, 11) * 50.0;
      var h_0 = r.nextInt_ak696k_k$(6, 9) * 50.0;
      var a_3 = r.nextDouble_s2xvfg_k$() * 6.2832;
      var s = 1200 + r.nextDouble_s2xvfg_k$() * 2300;
      // Inline function 'kotlin.math.cos' call
      var tmp$ret$25 = Math.cos(a_3);
      var x_5 = numberToInt((d_3.x_1 + tmp$ret$25 * s) / 50) * 50.0;
      // Inline function 'kotlin.math.sin' call
      var tmp$ret$26 = Math.sin(a_3);
      var y_4 = numberToInt((d_3.y_1 + tmp$ret$26 * s) / 50) * 50.0;
      if (x_5 < 400 || y_4 < 500 || x_5 + w_1 > this.width_1 - 400 || y_4 + h_0 > this.height_1 - 500)
        continue $l$loop_8;
      var ok_1 = {_v: true};
      var tmp_24 = x_5 - 100;
      var tmp_25 = y_4 - 150;
      var tmp_26 = x_5 + w_1 + 100;
      var tmp_27 = y_4 + h_0 + 150;
      rect(this, tmp_24, tmp_25, tmp_26, tmp_27, CityMap$lambda_9(this, ok_1));
      if (!ok_1._v)
        continue $l$loop_8;
      made_0 = made_0 + 1 | 0;
      var tmp_28 = x_5 + w_1;
      var tmp_29 = y_4 + h_0;
      rect(this, x_5, y_4, tmp_28, tmp_29, CityMap$lambda_10(this));
      var door = x_5 + r.nextInt_ak696k_k$(1, numberToInt(w_1 / 50) - 3 | 0) * 50.0;
      var tmp0_6 = this.things_1;
      // Inline function 'kotlin.collections.plusAssign' call
      var element_6 = new Thing('muro', x_5, y_4 + 50, 0, w_1);
      tmp0_6.add_utx5q5_k$(element_6);
      var tmp0_7 = this.things_1;
      // Inline function 'kotlin.collections.plusAssign' call
      var element_7 = new Thing('muro', x_5, y_4 + h_0, 1, h_0);
      tmp0_7.add_utx5q5_k$(element_7);
      var tmp0_8 = this.things_1;
      // Inline function 'kotlin.collections.plusAssign' call
      var element_8 = new Thing('muro', x_5 + w_1 - 50, y_4 + h_0, 1, h_0);
      tmp0_8.add_utx5q5_k$(element_8);
      if (door > x_5) {
        var tmp0_9 = this.things_1;
        // Inline function 'kotlin.collections.plusAssign' call
        var element_9 = new Thing('muro', x_5, y_4 + h_0, 0, door - x_5);
        tmp0_9.add_utx5q5_k$(element_9);
      }
      if (door + 150 < x_5 + w_1) {
        var tmp0_10 = this.things_1;
        // Inline function 'kotlin.collections.plusAssign' call
        var element_10 = new Thing('muro', door + 150, y_4 + h_0, 0, x_5 + w_1 - door - 150);
        tmp0_10.add_utx5q5_k$(element_10);
      }
      var tmp_30 = x_5 + w_1;
      var tmp_31 = y_4 + 50;
      rect(this, x_5, y_4, tmp_30, tmp_31, CityMap$lambda_11(this));
      var tmp_32 = x_5 + 50;
      var tmp_33 = y_4 + h_0;
      rect(this, x_5, y_4, tmp_32, tmp_33, CityMap$lambda_12(this));
      var tmp_34 = x_5 + w_1 - 50;
      var tmp_35 = x_5 + w_1;
      var tmp_36 = y_4 + h_0;
      rect(this, tmp_34, y_4, tmp_35, tmp_36, CityMap$lambda_13(this));
      if (door > x_5) {
        var tmp_37 = y_4 + h_0 - 50;
        var tmp_38 = y_4 + h_0;
        rect(this, x_5, tmp_37, door, tmp_38, CityMap$lambda_14(this));
      }
      if (door + 150 < x_5 + w_1) {
        var tmp_39 = door + 150;
        var tmp_40 = y_4 + h_0 - 50;
        var tmp_41 = x_5 + w_1;
        var tmp_42 = y_4 + h_0;
        rect(this, tmp_39, tmp_40, tmp_41, tmp_42, CityMap$lambda_15(this));
      }
      chest(this, x_5 + 95, y_4 + 105, 0.0, 'geladeira', 0);
      chest(this, x_5 + w_1 - 105, y_4 + 105, 0.0, r.nextBoolean_nfdk1h_k$() ? 'armario' : 'bau', 0);
      var tmp0_11 = this.spots_1;
      // Inline function 'kotlin.doubleArrayOf' call
      // Inline function 'kotlin.collections.plusAssign' call
      var element_11 = new Float64Array([x_5 + w_1 / 2, y_4 + h_0 / 2]);
      tmp0_11.add_utx5q5_k$(element_11);
    }
  }
  var _iterator__ex2g4s_9 = this.roads_1.iterator_jk1svi_k$();
  while (_iterator__ex2g4s_9.hasNext_bitz1p_k$()) {
    var p_0 = _iterator__ex2g4s_9.next_20eer_k$();
    var inductionVariable_7 = 2;
    var last_4 = p_0.get_size_woubt6_k$() - 2 | 0;
    if (inductionVariable_7 < last_4)
      $l$loop_10: do {
        var k_4 = inductionVariable_7;
        inductionVariable_7 = inductionVariable_7 + 1 | 0;
        if (r.nextInt_kn2qxo_k$(100) > 34)
          continue $l$loop_10;
        var a_4 = p_0.get_c1px32_k$(k_4);
        var b_7 = p_0.get_c1px32_k$(k_4 + 1 | 0);
        var tmp0_12 = b_7[0] - a_4[0];
        // Inline function 'kotlin.math.hypot' call
        var y_5 = b_7[1] - a_4[1];
        var l = hypot(tmp0_12, y_5);
        var side = r.nextBoolean_nfdk1h_k$() ? 1 : -1;
        var x_6 = a_4[0] - (b_7[1] - a_4[1]) / l * 165 * side;
        var y_6 = a_4[1] + (b_7[0] - a_4[0]) / l * 165 * side;
        var i_1 = ci(this, x_6, y_6);
        if (i_1 < 0 || this.blocked_1[i_1] || (!(this.ground_1[i_1] === 0) && !(this.ground_1[i_1] === 5)))
          continue $l$loop_10;
        var d_4 = this.districts_1.get_c1px32_k$(this.districtAt_cjcich_k$(x_6, y_6));
        var tmp0_13 = this.things_1;
        // Inline function 'kotlin.collections.plusAssign' call
        var element_12 = new Thing(d_4.props_1.get_c1px32_k$(r.nextInt_kn2qxo_k$(d_4.props_1.get_size_woubt6_k$())), x_6, y_6, r.nextInt_kn2qxo_k$(6), 1.0);
        tmp0_13.add_utx5q5_k$(element_12);
        var tmp_43 = y_6 - 10;
        stamp(this, x_6, tmp_43, 34.0, CityMap$lambda_16(this));
        if (r.nextInt_kn2qxo_k$(100) < 26) {
          var cx_0 = x_6 + 95;
          if (!this.isBlocked_2ybxk2_k$(cx_0, y_6) && !(this.groundAt_86ncka_k$(cx_0, y_6) === 2)) {
            chest(this, cx_0, y_6, 0.0, r.nextBoolean_nfdk1h_k$() ? 'lixeira' : 'caixa', 0);
          }
        }
      }
       while (inductionVariable_7 < last_4);
  }
  var gy = 90.0;
  while (gy < this.height_1) {
    var gx = 90.0;
    $l$loop_13: while (gx < this.width_1) {
      var x_7 = gx + r.nextInt_ak696k_k$(-72, 72);
      var y_7 = gy + r.nextInt_ak696k_k$(-72, 72);
      gx = gx + 156;
      var i_2 = ci(this, x_7, y_7);
      if (i_2 < 0 || this.blocked_1[i_2])
        continue $l$loop_13;
      var g = this.ground_1[i_2];
      if (!(g === 0) && !(g === 5))
        continue $l$loop_13;
      var d_5 = this.districts_1.get_c1px32_k$(this.districtAt_cjcich_k$(x_7, y_7));
      var dens = d_5.trees_1 * (0.25 + 1.5 * this.noise_unwkus_k$(x_7, y_7, 1100.0, 11)) * (g === 5 ? 0.35 : 1.0);
      var q_3 = r.nextDouble_s2xvfg_k$();
      if (q_3 > dens) {
        if (q_3 > 0.955) {
          var tmp0_14 = this.things_1;
          // Inline function 'kotlin.collections.plusAssign' call
          var element_13 = new Thing('pedra', x_7, y_7, r.nextInt_kn2qxo_k$(6), 0.7 + r.nextDouble_s2xvfg_k$() * 0.7);
          tmp0_14.add_utx5q5_k$(element_13);
          var tmp_44 = y_7 - 8;
          stamp(this, x_7, tmp_44, 32.0, CityMap$lambda_17(this));
        }
        continue $l$loop_13;
      }
      var near = false;
      // Inline function 'kotlin.intArrayOf' call
      var indexedObject = new Int32Array([-1, 0, 1]);
      var inductionVariable_8 = 0;
      var last_5 = indexedObject.length;
      while (inductionVariable_8 < last_5) {
        var o_0 = indexedObject[inductionVariable_8];
        inductionVariable_8 = inductionVariable_8 + 1 | 0;
        // Inline function 'kotlin.intArrayOf' call
        var indexedObject_0 = new Int32Array([-1, 0, 1]);
        var inductionVariable_9 = 0;
        var last_6 = indexedObject_0.length;
        while (inductionVariable_9 < last_6) {
          var o2 = indexedObject_0[inductionVariable_9];
          inductionVariable_9 = inductionVariable_9 + 1 | 0;
          var n = this.groundAt_86ncka_k$(x_7 + imul_0(o_0, 60), y_7 + imul_0(o2, 60));
          switch (n) {
            case 1:
            case 4:
            case 2:
            case 6:
              near = true;
              break;
          }
        }
      }
      var kind = near ? 'arbusto' : g === 5 ? 'coqueiro' : d_5.flora_1.get_c1px32_k$(r.nextInt_kn2qxo_k$(d_5.flora_1.get_size_woubt6_k$()));
      var tmp0_15 = this.things_1;
      // Inline function 'kotlin.collections.plusAssign' call
      var element_14 = new Thing(kind, x_7, y_7, r.nextInt_kn2qxo_k$(9), 0.8 + r.nextDouble_s2xvfg_k$() * 0.42);
      tmp0_15.add_utx5q5_k$(element_14);
      if (!(kind === 'arbusto')) {
        var tmp_45 = y_7 - 6;
        stamp(this, x_7, tmp_45, 27.0, CityMap$lambda_18(this));
      }
      if (!(kind === 'arbusto') && r.nextInt_kn2qxo_k$(100) < 2 && !this.isBlocked_2ybxk2_k$(x_7 + 80, y_7 + 20)) {
        chest(this, x_7 + 80, y_7 + 20, 0.0, 'bau', 0);
      }
    }
    gy = gy + 156;
  }
  var inductionVariable_10 = 0;
  var last_7 = this.ground_1.length - 1 | 0;
  if (inductionVariable_10 <= last_7)
    do {
      var i_3 = inductionVariable_10;
      inductionVariable_10 = inductionVariable_10 + 1 | 0;
      if (this.ground_1[i_3] === 2) {
        this.blocked_1[i_3] = true;
      }
    }
     while (inductionVariable_10 <= last_7);
  var _iterator__ex2g4s_10 = this.bases_1.iterator_jk1svi_k$();
  while (_iterator__ex2g4s_10.hasNext_bitz1p_k$()) {
    var b_8 = _iterator__ex2g4s_10.next_20eer_k$();
    stamp(this, b_8.x_1, b_8.y_1, 300.0, CityMap$lambda_19(this));
  }
  var _iterator__ex2g4s_11 = this.bases_1.iterator_jk1svi_k$();
  while (_iterator__ex2g4s_11.hasNext_bitz1p_k$()) {
    var b_9 = _iterator__ex2g4s_11.next_20eer_k$();
    var tmp_46 = b_9.x_1 - 210;
    var tmp_47 = b_9.y_1 - 190;
    var tmp_48 = b_9.x_1 - 60;
    var tmp_49 = b_9.y_1 - 90;
    rect(this, tmp_46, tmp_47, tmp_48, tmp_49, CityMap$lambda_20(this));
    var tmp_50 = b_9.x_1 + 170;
    var tmp_51 = b_9.y_1 - 60;
    stamp(this, tmp_50, tmp_51, 40.0, CityMap$lambda_21(this));
  }
  this.open_1 = new Int32Array(imul_0(this.cols_1, this.rows_1) + 1 | 0);
  this.f_1 = new Float32Array(imul_0(this.cols_1, this.rows_1));
  this.g_1 = new Float32Array(imul_0(this.cols_1, this.rows_1));
  this.from_1 = new Int32Array(imul_0(this.cols_1, this.rows_1));
  this.seen_1 = new Int32Array(imul_0(this.cols_1, this.rows_1));
  this.shut_1 = new Int32Array(imul_0(this.cols_1, this.rows_1));
  this.turn_1 = 0;
  this.size_1 = 0;
}
protoOf(CityMap).groundAt_86ncka_k$ = function (x, y) {
  var i = ci(this, x, y);
  return i < 0 ? 2 : this.ground_1[i];
};
protoOf(CityMap).isBlocked_2ybxk2_k$ = function (x, y) {
  var i = ci(this, x, y);
  return i < 0 || this.blocked_1[i];
};
protoOf(CityMap).noise_unwkus_k$ = function (x, y, size, s) {
  var fx = x / size;
  var fy = y / size;
  // Inline function 'kotlin.math.floor' call
  var tmp$ret$0 = Math.floor(fx);
  var ix = numberToInt(tmp$ret$0);
  // Inline function 'kotlin.math.floor' call
  var tmp$ret$1 = Math.floor(fy);
  var iy = numberToInt(tmp$ret$1);
  var u = fx - ix;
  var v = fy - iy;
  u = u * u * (3 - 2 * u);
  v = v * v * (3 - 2 * v);
  var a = hash_0(this, ix, iy, s);
  var b = hash_0(this, ix + 1 | 0, iy, s);
  var c = hash_0(this, ix, iy + 1 | 0, s);
  var d = hash_0(this, ix + 1 | 0, iy + 1 | 0, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
protoOf(CityMap).districtAt_cjcich_k$ = function (x, y) {
  var wx = x + (this.noise_unwkus_k$(x, y, 1500.0, 5) - 0.5) * 1700;
  var wy = y + (this.noise_unwkus_k$(x, y, 1500.0, 6) - 0.5) * 1700;
  var best = 0;
  var bd = 1.7976931348623157E308;
  var _iterator__ex2g4s = this.districts_1.iterator_jk1svi_k$();
  while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
    var d = _iterator__ex2g4s.next_20eer_k$();
    var tmp0 = wx - d.x_1;
    // Inline function 'kotlin.math.hypot' call
    var y_0 = (wy - d.y_1) * 0.72;
    var q = hypot(tmp0, y_0);
    if (q < bd) {
      bd = q;
      best = d.id_1;
    }
  }
  return best;
};
protoOf(CityMap).nearestBase_38dbv3_k$ = function (x, y) {
  var tmp0 = this.bases_1;
  var tmp$ret$0;
  $l$block_0: {
    // Inline function 'kotlin.collections.minByOrNull' call
    var iterator = tmp0.iterator_jk1svi_k$();
    if (!iterator.hasNext_bitz1p_k$()) {
      tmp$ret$0 = null;
      break $l$block_0;
    }
    var minElem = iterator.next_20eer_k$();
    if (!iterator.hasNext_bitz1p_k$()) {
      tmp$ret$0 = minElem;
      break $l$block_0;
    }
    var it = minElem;
    var tmp0_0 = it.x_1 - x;
    // Inline function 'kotlin.math.hypot' call
    var y_0 = it.y_1 - y;
    var minValue = hypot(tmp0_0, y_0);
    do {
      var e = iterator.next_20eer_k$();
      var tmp0_1 = e.x_1 - x;
      // Inline function 'kotlin.math.hypot' call
      var y_1 = e.y_1 - y;
      var v = hypot(tmp0_1, y_1);
      if (compareTo(minValue, v) > 0) {
        minElem = e;
        minValue = v;
      }
    }
     while (iterator.hasNext_bitz1p_k$());
    tmp$ret$0 = minElem;
  }
  return ensureNotNull(tmp$ret$0);
};
protoOf(CityMap).roof_5hcq2s_k$ = function (level) {
  return this.buildings_1.get_c1px32_k$(level - 1 | 0);
};
protoOf(CityMap).heightOf_dgjj5y_k$ = function (level) {
  return level === 0 ? 0.0 : this.roof_5hcq2s_k$(level).h_1;
};
protoOf(CityMap).clampRoof_5givqv_k$ = function (level, x, y) {
  var b = this.roof_5hcq2s_k$(level);
  // Inline function 'kotlin.doubleArrayOf' call
  return new Float64Array([coerceIn(x, b.x_1 + 26, b.x_1 + b.w_1 - 26), coerceIn(y, b.y_1 - b.d_1 + 34, b.y_1 - 26)]);
};
protoOf(CityMap).levelAt_gvyl1r_k$ = function (x, y, z) {
  var tmp;
  if (z <= 1) {
    tmp = 0;
  } else {
    var tmp0 = this.buildings_1;
    var tmp$ret$0;
    $l$block: {
      // Inline function 'kotlin.collections.firstOrNull' call
      var _iterator__ex2g4s = tmp0.iterator_jk1svi_k$();
      while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
        var element = _iterator__ex2g4s.next_20eer_k$();
        var tmp_0;
        var tmp_1;
        // Inline function 'kotlin.math.abs' call
        var x_0 = element.h_1 - z;
        if (Math.abs(x_0) < 2) {
          var containsLower = element.x_1;
          tmp_1 = x <= element.x_1 + element.w_1 ? containsLower <= x : false;
        } else {
          tmp_1 = false;
        }
        if (tmp_1) {
          var containsLower_0 = element.y_1 - element.d_1;
          tmp_0 = y <= element.y_1 ? containsLower_0 <= y : false;
        } else {
          tmp_0 = false;
        }
        if (tmp_0) {
          tmp$ret$0 = element;
          break $l$block;
        }
      }
      tmp$ret$0 = null;
    }
    var tmp0_safe_receiver = tmp$ret$0;
    var tmp1_elvis_lhs = tmp0_safe_receiver == null ? null : tmp0_safe_receiver.id_1;
    tmp = (tmp1_elvis_lhs == null ? -1 : tmp1_elvis_lhs) + 1 | 0;
  }
  return tmp;
};
protoOf(CityMap).clear_c77o7h_k$ = function (x1, y1, x2, y2) {
  var tmp0 = x2 - x1;
  // Inline function 'kotlin.math.hypot' call
  var y = y2 - y1;
  var d = hypot(tmp0, y);
  var n = numberToInt(d / 18) + 1 | 0;
  var inductionVariable = 0;
  if (inductionVariable <= n)
    do {
      var k = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      if (this.isBlocked_2ybxk2_k$(x1 + (x2 - x1) * k / n, y1 + (y2 - y1) * k / n))
        return false;
    }
     while (!(k === n));
  return true;
};
protoOf(CityMap).free_f09nf8_k$ = function (x, y) {
  if (!this.isBlocked_2ybxk2_k$(x, y)) {
    // Inline function 'kotlin.doubleArrayOf' call
    return new Float64Array([x, y]);
  }
  var inductionVariable = 1;
  if (inductionVariable <= 40)
    do {
      var q = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var best = null;
      var bd = 1.7976931348623157E308;
      var inductionVariable_0 = -q | 0;
      if (inductionVariable_0 <= q)
        do {
          var dx = inductionVariable_0;
          inductionVariable_0 = inductionVariable_0 + 1 | 0;
          var inductionVariable_1 = -q | 0;
          if (inductionVariable_1 <= q)
            $l$loop: do {
              var dy = inductionVariable_1;
              inductionVariable_1 = inductionVariable_1 + 1 | 0;
              var tmp0 = abs_0(dx);
              // Inline function 'kotlin.math.max' call
              var b = abs_0(dy);
              if (!(Math.max(tmp0, b) === q))
                continue $l$loop;
              var nx = ((numberToInt(x / 50) + dx | 0) + 0.5) * 50;
              var ny = ((numberToInt(y / 50) + dy | 0) + 0.5) * 50;
              if (!this.isBlocked_2ybxk2_k$(nx, ny)) {
                var tmp0_0 = nx - x;
                // Inline function 'kotlin.math.hypot' call
                var y_0 = ny - y;
                var d = hypot(tmp0_0, y_0);
                if (d < bd) {
                  bd = d;
                  // Inline function 'kotlin.doubleArrayOf' call
                  best = new Float64Array([nx, ny]);
                }
              }
            }
             while (!(dy === q));
        }
         while (!(dx === q));
      if (!(best == null))
        return best;
    }
     while (inductionVariable <= 40);
  // Inline function 'kotlin.doubleArrayOf' call
  return new Float64Array([x, y]);
};
protoOf(CityMap).walk_qzjlap_k$ = function (x1, y1, x2, y2, limit) {
  var goal = this.free_f09nf8_k$(x2, y2);
  if (this.clear_c77o7h_k$(x1, y1, goal[0], goal[1]))
    return listOf(goal);
  var st = this.free_f09nf8_k$(x1, y1);
  var s = ci(this, st[0], st[1]);
  var e = ci(this, goal[0], goal[1]);
  if (s < 0 || e < 0)
    return emptyList();
  this.turn_1 = this.turn_1 + 1 | 0;
  this.size_1 = 0;
  this.g_1[s] = 0.0;
  this.f_1[s] = 0.0;
  this.from_1[s] = -1;
  this.seen_1[s] = this.turn_1;
  push(this, s);
  var ex = e % this.cols_1 | 0;
  var ey = e / this.cols_1 | 0;
  var best = s;
  var bh = 3.4028235E38;
  var n = 0;
  $l$loop_0: while (this.size_1 > 0 && n < limit) {
    var c = pop(this);
    if (this.shut_1[c] === this.turn_1)
      continue $l$loop_0;
    this.shut_1[c] = this.turn_1;
    n = n + 1 | 0;
    var cx = c % this.cols_1 | 0;
    var cy = c / this.cols_1 | 0;
    var tmp0 = cx - ex | 0;
    // Inline function 'kotlin.math.hypot' call
    var y = cy - ey | 0;
    var hh = hypot(tmp0, y);
    if (hh < bh) {
      bh = hh;
      best = c;
    }
    if (c === e)
      break $l$loop_0;
    var inductionVariable = -1;
    if (inductionVariable <= 1)
      do {
        var dy = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var inductionVariable_0 = -1;
        if (inductionVariable_0 <= 1)
          $l$loop_4: do {
            var dx = inductionVariable_0;
            inductionVariable_0 = inductionVariable_0 + 1 | 0;
            if (dx === 0 && dy === 0)
              continue $l$loop_4;
            var nx = cx + dx | 0;
            var ny = cy + dy | 0;
            if (nx < 0 || ny < 0 || nx >= this.cols_1 || ny >= this.rows_1)
              continue $l$loop_4;
            var i = imul_0(ny, this.cols_1) + nx | 0;
            if (this.blocked_1[i] || this.shut_1[i] === this.turn_1)
              continue $l$loop_4;
            if (!(dx === 0) && !(dy === 0) && (this.blocked_1[imul_0(cy, this.cols_1) + nx | 0] || this.blocked_1[imul_0(ny, this.cols_1) + cx | 0]))
              continue $l$loop_4;
            var k = this.g_1[c] + (!(dx === 0) && !(dy === 0) ? 1.4142 : 1.0) * (this.ground_1[i] === 1 ? 0.9 : 1.0);
            if (!(this.seen_1[i] === this.turn_1) || k < this.g_1[i]) {
              this.seen_1[i] = this.turn_1;
              this.g_1[i] = k;
              this.from_1[i] = c;
              var tmp0_0 = nx - ex | 0;
              // Inline function 'kotlin.math.hypot' call
              var y_0 = ny - ey | 0;
              var tmp$ret$1 = hypot(tmp0_0, y_0);
              this.f_1[i] = k + tmp$ret$1 * 0.98;
              push(this, i);
            }
          }
           while (inductionVariable_0 <= 1);
      }
       while (inductionVariable <= 1);
  }
  var raw = ArrayList_init_$Create$();
  var c_0 = best;
  while (c_0 >= 0) {
    // Inline function 'kotlin.doubleArrayOf' call
    // Inline function 'kotlin.collections.plusAssign' call
    var element = new Float64Array([((c_0 % this.cols_1 | 0) + 0.5) * 50, ((c_0 / this.cols_1 | 0) + 0.5) * 50]);
    raw.add_utx5q5_k$(element);
    c_0 = this.from_1[c_0];
  }
  reverse(raw);
  if (best === e) {
    // Inline function 'kotlin.collections.plusAssign' call
    raw.add_utx5q5_k$(goal);
  }
  var out = ArrayList_init_$Create$();
  var px = st[0];
  var py = st[1];
  var i_0 = 0;
  while (i_0 < raw.get_size_woubt6_k$()) {
    var j = i_0;
    while ((j + 1 | 0) < raw.get_size_woubt6_k$() && (j - i_0 | 0) < 24 && this.clear_c77o7h_k$(px, py, raw.get_c1px32_k$(j + 1 | 0)[0], raw.get_c1px32_k$(j + 1 | 0)[1])) {
      j = j + 1 | 0;
    }
    // Inline function 'kotlin.collections.plusAssign' call
    var element_0 = raw.get_c1px32_k$(j);
    out.add_utx5q5_k$(element_0);
    px = raw.get_c1px32_k$(j)[0];
    py = raw.get_c1px32_k$(j)[1];
    i_0 = j + 1 | 0;
  }
  return out;
};
protoOf(CityMap).ladderFoot_f35u41_k$ = function (b) {
  return this.free_f09nf8_k$(b.ladderX_1, b.y_1 + 30);
};
protoOf(CityMap).path_zgswk3_k$ = function (fl, x, y, tl, tx, ty, limit) {
  var out = ArrayList_init_$Create$();
  if (fl === tl && fl > 0) {
    var p = this.clampRoof_5givqv_k$(fl, tx, ty);
    return listOf(new Waypoint(p[0], p[1], this.roof_5hcq2s_k$(fl).h_1, Move_WALK_getInstance(), fl));
  }
  var gx = x;
  var gy = y;
  if (fl > 0) {
    var b = this.roof_5hcq2s_k$(fl);
    var ex = coerceIn(tx, b.x_1 + 40, b.x_1 + b.w_1 - 40);
    // Inline function 'kotlin.collections.plusAssign' call
    var element = new Waypoint(ex, b.y_1 - 14, b.h_1, Move_WALK_getInstance(), fl);
    out.add_utx5q5_k$(element);
    var land = this.free_f09nf8_k$(ex, b.y_1 + 40);
    // Inline function 'kotlin.collections.plusAssign' call
    var element_0 = new Waypoint(land[0], land[1], 0.0, Move_DROP_getInstance(), 0);
    out.add_utx5q5_k$(element_0);
    gx = land[0];
    gy = land[1];
  }
  if (tl === 0) {
    // Inline function 'kotlin.collections.forEach' call
    var _iterator__ex2g4s = this.walk_qzjlap_k$(gx, gy, tx, ty, limit).iterator_jk1svi_k$();
    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
      var element_1 = _iterator__ex2g4s.next_20eer_k$();
      // Inline function 'kotlin.collections.plusAssign' call
      var element_2 = new Waypoint(element_1[0], element_1[1], 0.0, Move_WALK_getInstance(), 0);
      out.add_utx5q5_k$(element_2);
    }
    return out;
  }
  var b_0 = this.roof_5hcq2s_k$(tl);
  var ft = this.ladderFoot_f35u41_k$(b_0);
  var w = this.walk_qzjlap_k$(gx, gy, ft[0], ft[1], limit);
  var tmp;
  if (w.isEmpty_y1axqb_k$()) {
    tmp = true;
  } else {
    var tmp0 = last(w)[0] - ft[0];
    // Inline function 'kotlin.math.hypot' call
    var y_0 = last(w)[1] - ft[1];
    tmp = hypot(tmp0, y_0) > 60;
  }
  if (tmp) {
    // Inline function 'kotlin.collections.map' call
    // Inline function 'kotlin.collections.mapTo' call
    var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(w, 10));
    var _iterator__ex2g4s_0 = w.iterator_jk1svi_k$();
    while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
      var item = _iterator__ex2g4s_0.next_20eer_k$();
      var tmp$ret$8 = new Waypoint(item[0], item[1], 0.0, Move_WALK_getInstance(), 0);
      destination.add_utx5q5_k$(tmp$ret$8);
    }
    return plus(out, destination);
  }
  // Inline function 'kotlin.collections.forEach' call
  var _iterator__ex2g4s_1 = w.iterator_jk1svi_k$();
  while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
    var element_3 = _iterator__ex2g4s_1.next_20eer_k$();
    // Inline function 'kotlin.collections.plusAssign' call
    var element_4 = new Waypoint(element_3[0], element_3[1], 0.0, Move_WALK_getInstance(), 0);
    out.add_utx5q5_k$(element_4);
  }
  var p_0 = this.clampRoof_5givqv_k$(tl, tx, ty);
  // Inline function 'kotlin.collections.plusAssign' call
  var element_5 = new Waypoint(b_0.ladderX_1, b_0.y_1 - 30, b_0.h_1, Move_LADDER_getInstance(), tl);
  out.add_utx5q5_k$(element_5);
  // Inline function 'kotlin.collections.plusAssign' call
  var element_6 = new Waypoint(p_0[0], p_0[1], b_0.h_1, Move_WALK_getInstance(), tl);
  out.add_utx5q5_k$(element_6);
  return out;
};
protoOf(CityMap).path$default_oyzfng_k$ = function (fl, x, y, tl, tx, ty, limit, $super) {
  limit = limit === VOID ? 14000 : limit;
  return $super === VOID ? this.path_zgswk3_k$(fl, x, y, tl, tx, ty, limit) : $super.path_zgswk3_k$.call(this, fl, x, y, tl, tx, ty, limit);
};
protoOf(CityMap).toJson_edh1bx_k$ = function () {
  return json(CityMap$toJson$lambda(this));
};
function Move_WALK_getInstance() {
  Move_initEntries();
  return Move_WALK_instance;
}
function Move_LADDER_getInstance() {
  Move_initEntries();
  return Move_LADDER_instance;
}
function Move_DROP_getInstance() {
  Move_initEntries();
  return Move_DROP_instance;
}
function comma($this) {
  if (!$this.first_1) {
    $this.sb_1.append_t84oo1_k$(_Char___init__impl__6a9atx(44));
  }
  $this.first_1 = false;
}
function str($this, v) {
  $this.sb_1.append_t84oo1_k$(_Char___init__impl__6a9atx(34));
  var inductionVariable = 0;
  var last = v.length;
  while (inductionVariable < last) {
    var ch = charCodeAt(v, inductionVariable);
    inductionVariable = inductionVariable + 1 | 0;
    if (ch === _Char___init__impl__6a9atx(34))
      $this.sb_1.append_22ad7x_k$('\\"');
    else if (ch === _Char___init__impl__6a9atx(92))
      $this.sb_1.append_22ad7x_k$('\\\\');
    else if (Char__compareTo_impl_ypi4mb(ch, _Char___init__impl__6a9atx(32)) < 0) {
      var tmp = $this.sb_1.append_22ad7x_k$('\\u');
      // Inline function 'kotlin.code' call
      var tmp$ret$0 = Char__toInt_impl_vasixd(ch);
      tmp.append_22ad7x_k$(padStart(toString_2(tmp$ret$0, 16), 4, _Char___init__impl__6a9atx(48)));
    } else
      $this.sb_1.append_t84oo1_k$(ch);
  }
  $this.sb_1.append_t84oo1_k$(_Char___init__impl__6a9atx(34));
}
function JsonWriter$arr$lambda($items, $each) {
  return function ($this$list) {
    // Inline function 'kotlin.collections.forEach' call
    var _iterator__ex2g4s = $items.iterator_jk1svi_k$();
    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
      var element = _iterator__ex2g4s.next_20eer_k$();
      $each($this$list, element);
    }
    return Unit_instance;
  };
}
function JsonWriter(sb) {
  sb = sb === VOID ? StringBuilder_init_$Create$(1024) : sb;
  this.sb_1 = sb;
  this.first_1 = true;
}
protoOf(JsonWriter).key_2cdf3v_k$ = function (k) {
  comma(this);
  str(this, k);
  this.sb_1.append_t84oo1_k$(_Char___init__impl__6a9atx(58));
  this.first_1 = true;
  return this;
};
protoOf(JsonWriter).obj_rq38ps_k$ = function (block) {
  comma(this);
  this.sb_1.append_t84oo1_k$(_Char___init__impl__6a9atx(123));
  this.first_1 = true;
  block(this);
  this.sb_1.append_t84oo1_k$(_Char___init__impl__6a9atx(125));
  this.first_1 = false;
};
protoOf(JsonWriter).list_w2plax_k$ = function (block) {
  comma(this);
  this.sb_1.append_t84oo1_k$(_Char___init__impl__6a9atx(91));
  this.first_1 = true;
  block(this);
  this.sb_1.append_t84oo1_k$(_Char___init__impl__6a9atx(93));
  this.first_1 = false;
};
protoOf(JsonWriter).arr_ykja2b_k$ = function (k, items, each) {
  this.key_2cdf3v_k$(k);
  this.list_w2plax_k$(JsonWriter$arr$lambda(items, each));
};
protoOf(JsonWriter).s_phix99_k$ = function (k, v) {
  this.key_2cdf3v_k$(k);
  this.v_il49ys_k$(v);
};
protoOf(JsonWriter).n_vexftd_k$ = function (k, v) {
  this.key_2cdf3v_k$(k);
  this.v_cw3zr9_k$(v);
};
protoOf(JsonWriter).b_ax0pod_k$ = function (k, v) {
  this.key_2cdf3v_k$(k);
  comma(this);
  this.sb_1.append_g4kq45_k$(v);
};
protoOf(JsonWriter).raw_h13x4y_k$ = function (j) {
  comma(this);
  this.sb_1.append_22ad7x_k$(j);
};
protoOf(JsonWriter).v_il49ys_k$ = function (v) {
  comma(this);
  str(this, v);
};
protoOf(JsonWriter).v_cw3zr9_k$ = function (v) {
  comma(this);
  var tmp;
  if (typeof v === 'number') {
    tmp = true;
  } else {
    tmp = v instanceof Long;
  }
  if (tmp)
    this.sb_1.append_22ad7x_k$(toString_1(v));
  else {
    var d = numberToDouble(v);
    var r = round(d * 100) / 100;
    if (isNaN_0(r) || isInfinite(r))
      this.sb_1.append_t84oo1_k$(_Char___init__impl__6a9atx(48));
    else if (r === toNumber(numberToLong(r)))
      this.sb_1.append_nba67c_k$(numberToLong(r));
    else
      this.sb_1.append_22ad7x_k$(r.toString());
  }
};
protoOf(JsonWriter).toString = function () {
  return this.sb_1.toString();
};
function json(block) {
  var w = new JsonWriter();
  w.obj_rq38ps_k$(block);
  return w.toString();
}
function Goal(kind, target, amount, text) {
  this.kind_1 = kind;
  this.target_1 = target;
  this.amount_1 = amount;
  this.text_1 = text;
}
function Mission(key, title, npc, intro, outro, goals, coins, xp, parts, strict) {
  strict = strict === VOID ? false : strict;
  this.key_1 = key;
  this.title_1 = title;
  this.npc_1 = npc;
  this.intro_1 = intro;
  this.outro_1 = outro;
  this.goals_1 = goals;
  this.coins_1 = coins;
  this.xp_1 = xp;
  this.parts_1 = parts;
  this.strict_1 = strict;
}
function g($this, kind, target, n, text) {
  return new Goal(kind, target, n, text);
}
function pick($this, r, size) {
  // Inline function 'kotlin.comparisons.minOf' call
  var s = Math.min(size, 12);
  var tmp;
  switch (r.nextInt_kn2qxo_k$(9)) {
    case 0:
      tmp = g($this, 'kill', '', 15 + imul_0(8, s) | 0, 'Derrote ' + (15 + imul_0(8, s) | 0) + ' inimigos');
      break;
    case 1:
      tmp = g($this, 'head', '', 8 + imul_0(4, s) | 0, 'Acerte ' + (8 + imul_0(4, s) | 0) + ' golpes na cabe\xE7a');
      break;
    case 2:
      tmp = g($this, 'rescue', '', 1 + (s / 3 | 0) | 0, 'Resgate ' + (1 + (s / 3 | 0) | 0) + ' sobrevivente(s)');
      break;
    case 3:
      tmp = g($this, 'chest', '', 5 + imul_0(2, s) | 0, 'Reviste ' + (5 + imul_0(2, s) | 0) + ' lugares');
      break;
    case 4:
      tmp = g($this, 'combo', '', 10 + imul_0(3, s) | 0, 'Fa\xE7a um combo de ' + (10 + imul_0(3, s) | 0));
      break;
    case 5:
      tmp = g($this, 'roof', '', 3 + s | 0, 'Suba em ' + (3 + s | 0) + ' telhados');
      break;
    case 6:
      var e = listOf_0(['coxinha', 'pastel', 'milho', 'bule', 'jaca', 'brigadeiro', 'olhudo']).get_c1px32_k$(r.nextInt_kn2qxo_k$(7));
      var n = 5 + imul_0(2, s) | 0;
      tmp = g($this, 'enemy', e, n, 'Derrote ' + n + ': ' + getValue(Catalog_getInstance().enemyById_1, e).name_1);
      break;
    case 7:
      tmp = g($this, 'horde', '', 1, 'Sobreviva a uma horda');
      break;
    default:
      var pt = $this.partPool_1.get_c1px32_k$(r.nextInt_kn2qxo_k$($this.partPool_1.get_size_woubt6_k$()));
      var n_0 = 3 + s | 0;
      var tmp0 = Catalog_getInstance().parts_1;
      var tmp$ret$1;
      $l$block: {
        // Inline function 'kotlin.collections.first' call
        var _iterator__ex2g4s = tmp0.iterator_jk1svi_k$();
        while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
          var element = _iterator__ex2g4s.next_20eer_k$();
          if (element.id_1 === pt) {
            tmp$ret$1 = element;
            break $l$block;
          }
        }
        throw NoSuchElementException_init_$Create$_0('Collection contains no element matching the predicate.');
      }

      tmp = g($this, 'part', pt, n_0, 'Junte ' + n_0 + ': ' + tmp$ret$1.name_1);
      break;
  }
  return tmp;
}
function Done(mission, story, levels) {
  this.mission_1 = mission;
  this.story_1 = story;
  this.levels_1 = levels;
}
function matches($this, g, kind, target) {
  return g.kind_1 === kind && (g.target_1 === '' || g.target_1 === target);
}
function advance($this, p, key, g, amount) {
  if (g.kind_1 === 'combo') {
    p.max_1nc7us_k$(key, fromInt(amount));
  } else {
    p.add_hmlg0p_k$(key, fromInt(amount));
  }
}
function reward($this, p, m, friends) {
  p.earn_ddvfjg_k$(fromInt(m.coins_1), 'missao');
  // Inline function 'kotlin.collections.forEach' call
  // Inline function 'kotlin.collections.iterator' call
  var _iterator__ex2g4s = m.parts_1.get_entries_p20ztl_k$().iterator_jk1svi_k$();
  while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
    var element = _iterator__ex2g4s.next_20eer_k$();
    // Inline function 'kotlin.collections.component1' call
    var k = element.get_key_18j28a_k$();
    // Inline function 'kotlin.collections.component2' call
    var v = element.get_value_j01efc_k$();
    p.add_hmlg0p_k$('part:' + k, fromInt(v));
  }
  p.add_hmlg0p_k$('stat:missoes', new Long(1, 0));
  if (friends) {
    p.add_hmlg0p_k$('stat:missoes_amigos', new Long(1, 0));
  }
  if (m.strict_1) {
    p.add_hmlg0p_k$('stat:missoes_semcair', new Long(1, 0));
  }
  return p.gainXp_4jqh79_k$(fromInt(m.xp_1));
}
function Missions$write$lambda$lambda($this$arr, it) {
  $this$arr.obj_rq38ps_k$(Missions$write$lambda$lambda$lambda(it));
  return Unit_instance;
}
function Missions$write$lambda$lambda$lambda($it) {
  return function ($this$obj) {
    $this$obj.s_phix99_k$('kind', $it.kind_1);
    $this$obj.s_phix99_k$('target', $it.target_1);
    $this$obj.n_vexftd_k$('amount', $it.amount_1);
    $this$obj.s_phix99_k$('text', $it.text_1);
    return Unit_instance;
  };
}
function Missions$write$lambda$lambda_0($m) {
  return function ($this$obj) {
    // Inline function 'kotlin.collections.forEach' call
    // Inline function 'kotlin.collections.iterator' call
    var _iterator__ex2g4s = $m.parts_1.get_entries_p20ztl_k$().iterator_jk1svi_k$();
    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
      var element = _iterator__ex2g4s.next_20eer_k$();
      // Inline function 'kotlin.collections.component1' call
      var k = element.get_key_18j28a_k$();
      // Inline function 'kotlin.collections.component2' call
      var v = element.get_value_j01efc_k$();
      $this$obj.n_vexftd_k$(k, v);
    }
    return Unit_instance;
  };
}
function Missions$write$lambda($pm) {
  return function ($this$obj) {
    var _destruct__k2r9zo = $pm;
    var m = _destruct__k2r9zo.component1_7eebsc_k$();
    var st = _destruct__k2r9zo.component2_7eebsb_k$();
    $this$obj.s_phix99_k$('key', m.key_1);
    $this$obj.s_phix99_k$('title', m.title_1);
    $this$obj.s_phix99_k$('npc', m.npc_1);
    $this$obj.s_phix99_k$('intro', m.intro_1);
    $this$obj.s_phix99_k$('outro', m.outro_1);
    $this$obj.n_vexftd_k$('coins', m.coins_1);
    $this$obj.n_vexftd_k$('xp', m.xp_1);
    $this$obj.b_ax0pod_k$('strict', m.strict_1);
    $this$obj.n_vexftd_k$('step', st.first_1);
    $this$obj.n_vexftd_k$('have', st.second_1);
    $this$obj.n_vexftd_k$('slot', st.third_1);
    $this$obj.arr_ykja2b_k$('goals', m.goals_1, Missions$write$lambda$lambda);
    $this$obj.key_2cdf3v_k$('parts');
    $this$obj.obj_rq38ps_k$(Missions$write$lambda$lambda_0(m));
    return Unit_instance;
  };
}
function Missions() {
  Missions_instance = this;
  this.chapters_1 = listOf_0([new Mission('c0', 'O caldo entornou', 'marmita', 'Ei, voc\xEA! A F\xE1brica Gororoba jogou TODAS as comidas da cidade numa panela s\xF3. Quem comeu virou zumbi. Quem sobrou no prato criou perna. Me ajuda a limpar a rua?', 'Nada mau para quem tem bra\xE7o de macarr\xE3o! Agora a gente precisa de arma de verdade.', listOf_0([g(this, 'zombie', '', 5, 'Derrote 5 zumbis'), g(this, 'chest', '', 2, 'Reviste 2 lixeiras ou caixas')]), 25, 40, mapOf_0([to('panela', 1), to('cabo', 1)])), new Mission('c1', 'Faz com o que tem', 'parafuso', 'Sou o Seu Parafuso. Loja fechou? Abre a gaveta! Junta um peda\xE7o daqui, outro dali e pronto: gambiarra. Abre a Oficina e monta a sua primeira.', 'Olha que beleza! Feia, torta e funciona. Assim que eu gosto.', listOf_0([g(this, 'craft', '', 1, 'Monte uma arma na Oficina'), g(this, 'weaponkill', '', 8, 'Derrote 8 inimigos')]), 35, 60, mapOf_0([to('mola', 1), to('cabo', 1), to('prego', 2)])), new Mission('c2', 'Tem gente no telhado!', 'marmita', 'Escuta... gritaram l\xE1 de cima! Tem sobrevivente preso nos pr\xE9dios. Toca no telhado que voc\xEA acha a escada sozinho. Traz esse povo para a base!', 'Mais uma boca pra alimentar. Do jeito que eu gosto!', listOf_0([g(this, 'roof', '', 2, 'Suba em 2 telhados'), g(this, 'rescue', '', 1, 'Leve 1 sobrevivente at\xE9 uma base')]), 45, 90, mapOf_0([to('fita', 2), to('retalho', 3)])), new Mission('c3', 'Feira do fim do mundo', 'linha', 'Eu sou a Tia Linha, costuro para as estrelas. Meus tecidos ficaram na Feira Livre e a coxinha tomou conta! Vai l\xE1, meu anjo.', 'Meus retalhos! Passa no Ateli\xEA que eu te deixo um luxo.', listOf_0([g(this, 'district', '1', 1, 'Chegue \xE0 Feira Livre'), g(this, 'monster', '', 10, 'Derrote 10 monstros de comida')]), 60, 130, mapOf(to('retalho', 6))), new Mission('c4', 'A panela que anda', 'marmita', 'Eu conhe\xE7o essa panela. Era MINHA! Agora tem dente, perna e raiva. Leva seus amigos e desliga esse fogo.', 'Descansa, minha velha. A sopa era boa.', listOf(g(this, 'boss', 'panelao', 1, 'Derrote o Panel\xE3o Sinistro')), 100, 220, mapOf_0([to('motor', 1), to('lamina', 2)])), new Mission('c5', 'Centro Frito', 'bipe', 'BIPE. Unidade de entregas B1P3 pede socorro. Muitos zumbis no Centro. Dica de rob\xF4: toque NA CABE\xC7A deles para dano dobrado. BIPE.', 'BIPE! Efici\xEAncia craniana aprovada.', listOf_0([g(this, 'district', '2', 1, 'Chegue ao Centro Frito'), g(this, 'head', '', 12, 'Acerte 12 golpes na cabe\xE7a')]), 90, 260, mapOf(to('pilha', 3))), new Mission('c6', 'Sinal nas alturas', 'bipe', 'BIPE. Preciso de pilhas e de um lugar alto para captar o sinal da F\xE1brica. Algo l\xE1 dentro ainda est\xE1 cozinhando.', "Sinal captado: 'mais... sal...'. Isso \xE9 preocupante. BIPE.", listOf_0([g(this, 'part', 'pilha', 5, 'Junte 5 pilhas'), g(this, 'roof', '', 5, 'Suba em 5 telhados')]), 110, 320, mapOf(to('ima', 2))), new Mission('c7', 'Caldo salgado', 'parafuso', 'A \xE1gua da Praia virou caldo! O milho est\xE1 atirando em todo mundo. Vai l\xE1 e usa o ambiente: esquiva deslizando o dedo.', 'Voltou inteiro e bronzeado. Respeito.', listOf_0([g(this, 'district', '3', 1, 'Chegue \xE0 Praia do Caldo'), g(this, 'enemy', 'milho', 8, 'Derrote 8 Milhos Metralha'), g(this, 'dodge', '', 3, 'Esquive de 3 golpes')]), 130, 380, mapOf_0([to('garrafa', 2), to('fogos', 2)])), new Mission('c8', 'Dona Geladeira', 'linha', 'Meu casaco de inverno est\xE1 DENTRO da Dona Geladeira. Ela anda por a\xED, gelando a turma. Quero meu casaco de volta!', 'Est\xE1 com cheiro de peixe, mas \xE9 meu. Obrigada, criatura!', listOf(g(this, 'boss', 'geladeira', 1, 'Derrote a Dona Geladeira')), 180, 500, mapOf_0([to('gelo', 3), to('retalho', 8)])), new Mission('c9', 'Montanha-russa de zumbi', 'marmita', 'O Parque Abacaxi ficou cheio! Quero ver combo grande. N\xE3o deixa a peteca cair!', 'Isso sim \xE9 divers\xE3o em fam\xEDlia.', listOf_0([g(this, 'district', '4', 1, 'Chegue ao Parque Abacaxi'), g(this, 'combo', '', 15, 'Fa\xE7a um combo de 15'), g(this, 'kill', '', 25, 'Derrote 25 inimigos')]), 170, 560, mapOf_0([to('mola', 3), to('ima', 1)])), new Mission('c10', 'Ningu\xE9m fica para tr\xE1s', 'bipe', 'BIPE. Tr\xEAs sobreviventes localizados. Antes da F\xE1brica, todos precisam estar seguros. \xC9 o protocolo do cora\xE7\xE3o.', 'Todos a salvo. Meu cora\xE7\xE3o \xE9 uma pilha, mas bateu. BIPE.', listOf_0([g(this, 'rescue', '', 3, 'Resgate 3 sobreviventes'), g(this, 'horde', '', 1, 'Sobreviva a uma horda')]), 220, 700, mapOf_0([to('motor', 2), to('pilha', 3)])), new Mission('c11', 'A F\xE1brica Gororoba', 'marmita', '\xC9 agora. O Polvo de Espaguete guarda o caldeir\xE3o. Junta o bonde, enche o bolso de gambiarra e vai!', 'Conseguimos! Mas... ih. A receita est\xE1 mudando sozinha. Cada panela que a gente desliga, acende outra. Bom, fome eu nunca passo. Bora de novo?', listOf_0([g(this, 'district', '7', 1, 'Chegue \xE0 F\xE1brica Gororoba'), g(this, 'kill', '', 30, 'Limpe a F\xE1brica: 30 inimigos'), g(this, 'boss', 'espaguete', 1, 'Derrote o Polvo de Espaguete')]), 400, 1200, mapOf_0([to('lamina', 3), to('motor', 3), to('retalho', 15)]))]);
  this.storyLength_1 = this.chapters_1.get_size_woubt6_k$();
  this.dishes_1 = listOf_0(['Farofa Furiosa', 'Mingau Maldito', 'Pir\xE3o Pirado', 'Vatap\xE1 Valente', 'Moqueca Maluca', 'Angu Assombrado', 'Cuscuz C\xF3smico', 'Quindim Quebrado', 'Tapioca Turbinada', 'Rabada Radioativa', 'Sopa Sinistra', 'Pudim Perdido']);
  this.npcs_1 = listOf_0(['marmita', 'parafuso', 'linha', 'bipe']);
  var tmp = this;
  // Inline function 'kotlin.collections.filter' call
  var tmp0 = Catalog_getInstance().partIds_1;
  // Inline function 'kotlin.collections.filterTo' call
  var destination = ArrayList_init_$Create$();
  var _iterator__ex2g4s = tmp0.iterator_jk1svi_k$();
  while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
    var element = _iterator__ex2g4s.next_20eer_k$();
    if (!(element === 'retalho')) {
      destination.add_utx5q5_k$(element);
    }
  }
  tmp.partPool_1 = destination;
}
protoOf(Missions).story_vzz98h_k$ = function (p) {
  var i = convertToInt(p.get_6bo4tg_k$('story:i'));
  if (i < this.chapters_1.get_size_woubt6_k$())
    return this.chapters_1.get_c1px32_k$(i);
  var n = (i - this.chapters_1.get_size_woubt6_k$() | 0) + 1 | 0;
  var r = Random_0(imul_0(convertToInt(p.get_6bo4tg_k$('seed')), 31) + i | 0);
  var boss = Catalog_getInstance().bosses_1.get_c1px32_k$(r.nextInt_kn2qxo_k$(Catalog_getInstance().bosses_1.get_size_woubt6_k$()));
  var dish = this.dishes_1.get_c1px32_k$((i + r.nextInt_kn2qxo_k$(this.dishes_1.get_size_woubt6_k$()) | 0) % this.dishes_1.get_size_woubt6_k$() | 0);
  var d = r.nextInt_kn2qxo_k$(8);
  var dName = City_getInstance().get_map_18j0ul_k$().districts_1.get_c1px32_k$(d).name_1;
  var size = 1 + (n / 6 | 0) | 0;
  var middle = pick(this, r, size);
  return new Mission('r' + i, 'Receita n\xBA ' + n + ': ' + dish, this.npcs_1.get_c1px32_k$(r.nextInt_kn2qxo_k$(4)), 'A panela acendeu de novo! Agora \xE9 ' + dish + ', e o cheiro vem de ' + dName + '. Voc\xEA j\xE1 sabe o que fazer.', 'Mais uma receita riscada do caderno. A pr\xF3xima j\xE1 est\xE1 fervendo...', listOf_0([g(this, 'district', '' + d, 1, 'Chegue a: ' + dName), middle, g(this, 'boss', boss, 1, 'Derrote: ' + getValue(Catalog_getInstance().enemyById_1, boss).name_1)]), 200 + imul_0(40, n) | 0, 700 + imul_0(120, n) | 0, mapOf_0([to(this.partPool_1.get_c1px32_k$(r.nextInt_kn2qxo_k$(this.partPool_1.get_size_woubt6_k$())), 3 + (n / 5 | 0) | 0), to(this.partPool_1.get_c1px32_k$(r.nextInt_kn2qxo_k$(this.partPool_1.get_size_woubt6_k$())), 3), to('retalho', 5 + (n / 4 | 0) | 0)]));
};
protoOf(Missions).job_1wn86p_k$ = function (p, slot) {
  var serial = convertToInt(p.get_6bo4tg_k$('job' + slot + ':i'));
  var r = Random_0((imul_0(convertToInt(p.get_6bo4tg_k$('seed')), 17) + imul_0(serial, 7919) | 0) + imul_0(slot, 104729) | 0);
  var lvl = coerceAtLeast(convertToInt(p.get_6bo4tg_k$('job' + slot + ':l')), 1);
  var size = 1 + (lvl / 8 | 0) | 0;
  var tmp;
  if (serial === 0) {
    switch (slot) {
      case 0:
        tmp = g(this, 'kill', '', 10, 'Derrote 10 inimigos');
        break;
      case 1:
        tmp = g(this, 'head', '', 5, 'Acerte 5 golpes na cabe\xE7a');
        break;
      default:
        tmp = g(this, 'chest', '', 5, 'Reviste 5 lugares');
        break;
    }
  } else if (r.nextInt_kn2qxo_k$(5) === 0) {
    var tmp1_elvis_lhs = Catalog_getInstance().weaponById_1.get_wei43m_k$(p.text_qh1rkj_k$('job' + slot + ':w', 'vassoura'));
    var w = tmp1_elvis_lhs == null ? Catalog_getInstance().weapons_1.get_c1px32_k$(0) : tmp1_elvis_lhs;
    // Inline function 'kotlin.comparisons.minOf' call
    var tmp$ret$0 = Math.min(size, 10);
    var n = 6 + imul_0(3, tmp$ret$0) | 0;
    tmp = g(this, 'weaponkill', w.id_1, n, 'Derrote ' + n + ' com ' + w.name_1);
  } else {
    tmp = pick(this, r, size);
  }
  var goal = tmp;
  var strict = serial > 0 && r.nextInt_kn2qxo_k$(4) === 0 && listOf_0(['kill', 'head', 'enemy', 'weaponkill']).contains_aljjnj_k$(goal.kind_1);
  var base = 12 + imul_0(lvl, 2) | 0;
  return new Mission('j' + slot + '.' + serial, strict ? 'Sem cair!' : goal.text_1, this.npcs_1.get_c1px32_k$((serial + slot | 0) % 4 | 0), '', '', listOf(goal), strict ? imul_0(base, 2) : base, 25 + imul_0(lvl, 9) | 0, mapOf(to(r.nextInt_kn2qxo_k$(3) === 0 ? 'retalho' : this.partPool_1.get_c1px32_k$(r.nextInt_kn2qxo_k$(this.partPool_1.get_size_woubt6_k$())), 1 + r.nextInt_kn2qxo_k$(2) | 0)), strict);
};
protoOf(Missions).nextJob_9u6zlg_k$ = function (p, slot) {
  p.add_hmlg0p_k$('job' + slot + ':i', new Long(1, 0));
  p.set_tzkcqi_k$('job' + slot + ':p', new Long(0, 0));
  p.set_tzkcqi_k$('job' + slot + ':l', fromInt(p.get_level_ium7h7_k$()));
  p.setText_xh9g2p_k$('job' + slot + ':w', p.weapon_d3fhlw_k$().id_1);
};
protoOf(Missions).event_w4l4nj_k$ = function (p, kind, target, amount, friends) {
  var done = null;
  var m = this.story_vzz98h_k$(p);
  var gi = convertToInt(p.get_6bo4tg_k$('story:g'));
  if (gi < m.goals_1.get_size_woubt6_k$() && matches(this, m.goals_1.get_c1px32_k$(gi), kind, target)) {
    advance(this, p, 'story:p', m.goals_1.get_c1px32_k$(gi), amount);
    if (compare(p.get_6bo4tg_k$('story:p'), fromInt(m.goals_1.get_c1px32_k$(gi).amount_1)) >= 0) {
      p.set_tzkcqi_k$('story:p', new Long(0, 0));
      p.set_tzkcqi_k$('story:g', add(numberToLong(gi), new Long(1, 0)));
      if ((gi + 1 | 0) >= m.goals_1.get_size_woubt6_k$()) {
        p.set_tzkcqi_k$('story:g', new Long(0, 0));
        p.add_hmlg0p_k$('story:i', new Long(1, 0));
        done = ArrayList_init_$Create$();
        done.add_utx5q5_k$(new Done(m, true, reward(this, p, m, friends)));
      }
    }
  }
  var inductionVariable = 0;
  if (inductionVariable <= 2)
    $l$loop: do {
      var s = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var j = this.job_1wn86p_k$(p, s);
      if (!matches(this, j.goals_1.get_c1px32_k$(0), kind, target))
        continue $l$loop;
      advance(this, p, 'job' + s + ':p', j.goals_1.get_c1px32_k$(0), amount);
      if (compare(p.get_6bo4tg_k$('job' + s + ':p'), fromInt(j.goals_1.get_c1px32_k$(0).amount_1)) >= 0) {
        this.nextJob_9u6zlg_k$(p, s);
        if (done == null)
          done = ArrayList_init_$Create$();
        done.add_utx5q5_k$(new Done(j, false, reward(this, p, j, friends)));
      }
    }
     while (inductionVariable <= 2);
  var tmp0_elvis_lhs = done;
  return tmp0_elvis_lhs == null ? emptyList() : tmp0_elvis_lhs;
};
protoOf(Missions).event$default_mbqnkc_k$ = function (p, kind, target, amount, friends, $super) {
  friends = friends === VOID ? false : friends;
  return $super === VOID ? this.event_w4l4nj_k$(p, kind, target, amount, friends) : $super.event_w4l4nj_k$.call(this, p, kind, target, amount, friends);
};
protoOf(Missions).fell_i00mx_k$ = function (p) {
  var inductionVariable = 0;
  if (inductionVariable <= 2)
    do {
      var s = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      if (this.job_1wn86p_k$(p, s).strict_1) {
        p.set_tzkcqi_k$('job' + s + ':p', new Long(0, 0));
      }
    }
     while (inductionVariable <= 2);
};
protoOf(Missions).write_dv3687_k$ = function (w, pm) {
  return w.obj_rq38ps_k$(Missions$write$lambda(pm));
};
protoOf(Missions).storyState_9vl3ja_k$ = function (p) {
  return to(this.story_vzz98h_k$(p), new Triple(convertToInt(p.get_6bo4tg_k$('story:g')), p.get_6bo4tg_k$('story:p'), -1));
};
protoOf(Missions).jobState_fi6ddm_k$ = function (p, s) {
  return to(this.job_1wn86p_k$(p, s), new Triple(0, p.get_6bo4tg_k$('job' + s + ':p'), s));
};
var Missions_instance;
function Missions_getInstance() {
  if (Missions_instance == null)
    new Missions();
  return Missions_instance;
}
function City$map$delegate$lambda() {
  return new CityMap();
}
function City$_get_map_$ref_z5rkfp() {
  return function (p0) {
    return p0.get_map_18j0ul_k$();
  };
}
function City() {
  City_instance = this;
  var tmp = this;
  tmp.map$delegate_1 = lazy(City$map$delegate$lambda);
}
protoOf(City).get_map_18j0ul_k$ = function () {
  var tmp0 = this.map$delegate_1;
  var tmp = KProperty1;
  // Inline function 'kotlin.getValue' call
  getPropertyCallableRef('map', 1, tmp, City$_get_map_$ref_z5rkfp(), null);
  return tmp0.get_value_j01efc_k$();
};
var City_instance;
function City_getInstance() {
  if (City_instance == null)
    new City();
  return City_instance;
}
function Companion_9() {
}
protoOf(Companion_9).fresh_e0bazy_k$ = function (id, name) {
  // Inline function 'kotlin.apply' call
  var this_0 = new Profile(id, name);
  var seed = bitwiseAnd(fromInt(getStringHashCode(id)), new Long(2147483647, 0));
  this_0.set_tzkcqi_k$('level', new Long(1, 0));
  this_0.set_tzkcqi_k$('base:0', new Long(1, 0));
  this_0.set_tzkcqi_k$('part:cabo', new Long(1, 0));
  this_0.set_tzkcqi_k$('seed', seed);
  var r = Random_0(convertToInt(seed));
  var _iterator__ex2g4s = listOf_0(['corpo', 'cor', 'olhos', 'boca', 'cabelo']).iterator_jk1svi_k$();
  while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
    var slot = _iterator__ex2g4s.next_20eer_k$();
    // Inline function 'kotlin.collections.filter' call
    var tmp0 = Catalog_getInstance().cosmetics_1;
    // Inline function 'kotlin.collections.filterTo' call
    var destination = ArrayList_init_$Create$();
    var _iterator__ex2g4s_0 = tmp0.iterator_jk1svi_k$();
    while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
      var element = _iterator__ex2g4s_0.next_20eer_k$();
      if (element.slot_1 === slot && element.price_1 === 0 && element.cloth_1 === 0) {
        destination.add_utx5q5_k$(element);
      }
    }
    var free = destination;
    this_0.setText_xh9g2p_k$('look:' + slot, free.get_c1px32_k$(r.nextInt_kn2qxo_k$(free.get_size_woubt6_k$())).id_1);
  }
  return this_0;
};
var Companion_instance_9;
function Companion_getInstance_9() {
  return Companion_instance_9;
}
function Profile$lookString$lambda(this$0) {
  return function (it) {
    return substringAfter(this$0.look_q7c41x_k$(it), _Char___init__impl__6a9atx(46));
  };
}
function Profile$toJson$lambda$lambda(this$0) {
  return function ($this$list) {
    var tmp0_safe_receiver = this$0.power_z3yzil_k$(0);
    var tmp1_elvis_lhs = tmp0_safe_receiver == null ? null : tmp0_safe_receiver.id_1;
    $this$list.v_il49ys_k$(tmp1_elvis_lhs == null ? '' : tmp1_elvis_lhs);
    var tmp2_safe_receiver = this$0.power_z3yzil_k$(1);
    var tmp3_elvis_lhs = tmp2_safe_receiver == null ? null : tmp2_safe_receiver.id_1;
    $this$list.v_il49ys_k$(tmp3_elvis_lhs == null ? '' : tmp3_elvis_lhs);
    return Unit_instance;
  };
}
function Profile$toJson$lambda$lambda_0(this$0) {
  return function ($this$obj) {
    $this$obj.n_vexftd_k$('vida', this$0.maxHp_1pq170_k$());
    $this$obj.n_vexftd_k$('forca', this$0.weaponDamage_utd5sc_k$(this$0.weapon_d3fhlw_k$()));
    $this$obj.n_vexftd_k$('sorte', this$0.crit_1tmu2_k$() * 100);
    $this$obj.n_vexftd_k$('pernas', this$0.speed_1ta05j_k$());
    $this$obj.n_vexftd_k$('poder', this$0.powerMul_e75im7_k$() * 100);
    return Unit_instance;
  };
}
function Profile$toJson$lambda$lambda_1(this$0) {
  return function ($this$obj) {
    // Inline function 'kotlin.collections.forEach' call
    var _iterator__ex2g4s = Catalog_getInstance().upgrades_1.iterator_jk1svi_k$();
    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
      var element = _iterator__ex2g4s.next_20eer_k$();
      $this$obj.n_vexftd_k$(element.id_1, Rules_instance.upgradeCost_x12ev2_k$(element, this$0.get_6bo4tg_k$('upg:' + element.id_1)));
    }
    return Unit_instance;
  };
}
function Profile$toJson$lambda$lambda_2(this$0) {
  return function ($this$obj) {
    // Inline function 'kotlin.collections.forEach' call
    // Inline function 'kotlin.collections.iterator' call
    var _iterator__ex2g4s = this$0.nums_1.get_entries_p20ztl_k$().iterator_jk1svi_k$();
    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
      var element = _iterator__ex2g4s.next_20eer_k$();
      // Inline function 'kotlin.collections.component1' call
      var k = element.get_key_18j28a_k$();
      // Inline function 'kotlin.collections.component2' call
      var v = element.get_value_j01efc_k$();
      if (!equalsLong(v, new Long(0, 0)) && !startsWith(k, 'roof:')) {
        $this$obj.n_vexftd_k$(k, v);
      }
    }
    return Unit_instance;
  };
}
function Profile$toJson$lambda$lambda_3(this$0) {
  return function ($this$arr, it) {
    Missions_getInstance().write_dv3687_k$($this$arr, Missions_getInstance().jobState_fi6ddm_k$(this$0, it));
    return Unit_instance;
  };
}
function Profile$toJson$lambda$lambda$lambda($a, $tier, this$0, $target) {
  return function ($this$list) {
    $this$list.v_il49ys_k$($a.id_1);
    $this$list.v_cw3zr9_k$($tier);
    $this$list.v_cw3zr9_k$(this$0.get_6bo4tg_k$($a.stat_1));
    $this$list.v_cw3zr9_k$(equalsLong($target, new Long(-1, 2147483647)) ? new Long(-1, -1) : $target);
    $this$list.v_cw3zr9_k$(Catalog_getInstance().achievementReward_lottnu_k$($a, $tier));
    return Unit_instance;
  };
}
function Profile$toJson$lambda$lambda_4(this$0) {
  return function ($this$arr, a) {
    var tier = convertToInt(this$0.get_6bo4tg_k$('ach:' + a.id_1));
    var target = Catalog_getInstance().achievementTarget_x7nshg_k$(a, tier);
    $this$arr.list_w2plax_k$(Profile$toJson$lambda$lambda$lambda(a, tier, this$0, target));
    return Unit_instance;
  };
}
function Profile$toJson$lambda(this$0) {
  return function ($this$json) {
    $this$json.s_phix99_k$('id', this$0.id_1);
    $this$json.s_phix99_k$('name', this$0.name_1);
    $this$json.n_vexftd_k$('level', this$0.get_level_ium7h7_k$());
    $this$json.n_vexftd_k$('xp', this$0.get_6bo4tg_k$('xp'));
    $this$json.n_vexftd_k$('xpNext', Rules_instance.xpFor_hy6g7b_k$(this$0.get_level_ium7h7_k$()));
    $this$json.n_vexftd_k$('coins', this$0.get_coins_ipu6l5_k$());
    $this$json.s_phix99_k$('weapon', this$0.weapon_d3fhlw_k$().id_1);
    $this$json.s_phix99_k$('look', this$0.lookString_5h93m8_k$());
    $this$json.key_2cdf3v_k$('powers');
    $this$json.list_w2plax_k$(Profile$toJson$lambda$lambda(this$0));
    $this$json.key_2cdf3v_k$('stats');
    $this$json.obj_rq38ps_k$(Profile$toJson$lambda$lambda_0(this$0));
    $this$json.key_2cdf3v_k$('costs');
    $this$json.obj_rq38ps_k$(Profile$toJson$lambda$lambda_1(this$0));
    $this$json.key_2cdf3v_k$('nums');
    $this$json.obj_rq38ps_k$(Profile$toJson$lambda$lambda_2(this$0));
    $this$json.key_2cdf3v_k$('story');
    Missions_getInstance().write_dv3687_k$($this$json, Missions_getInstance().storyState_9vl3ja_k$(this$0));
    var tmp = numberRangeToNumber(0, 2);
    $this$json.arr_ykja2b_k$('jobs', tmp, Profile$toJson$lambda$lambda_3(this$0));
    var tmp_0 = Catalog_getInstance().achievements_1;
    $this$json.arr_ykja2b_k$('ach', tmp_0, Profile$toJson$lambda$lambda_4(this$0));
    return Unit_instance;
  };
}
function Profile(id, name, nums, texts) {
  nums = nums === VOID ? HashMap_init_$Create$() : nums;
  texts = texts === VOID ? HashMap_init_$Create$() : texts;
  this.id_1 = id;
  this.name_1 = name;
  this.nums_1 = nums;
  this.texts_1 = texts;
  this.dirtyNums_1 = HashSet_init_$Create$();
  this.dirtyTexts_1 = HashSet_init_$Create$();
  this.ledger_1 = HashMap_init_$Create$();
  this.version_1 = 0;
}
protoOf(Profile).get_6bo4tg_k$ = function (k) {
  var tmp0_elvis_lhs = this.nums_1.get_wei43m_k$(k);
  return tmp0_elvis_lhs == null ? new Long(0, 0) : tmp0_elvis_lhs;
};
protoOf(Profile).set_tzkcqi_k$ = function (k, v) {
  if (!equals(this.nums_1.get_wei43m_k$(k), v)) {
    // Inline function 'kotlin.collections.set' call
    this.nums_1.put_4fpzoq_k$(k, v);
    // Inline function 'kotlin.collections.plusAssign' call
    this.dirtyNums_1.add_utx5q5_k$(k);
    this.version_1 = this.version_1 + 1 | 0;
  }
};
protoOf(Profile).add_hmlg0p_k$ = function (k, d) {
  if (!equalsLong(d, new Long(0, 0))) {
    this.set_tzkcqi_k$(k, add(this.get_6bo4tg_k$(k), d));
  }
};
protoOf(Profile).max_1nc7us_k$ = function (k, v) {
  if (compare(v, this.get_6bo4tg_k$(k)) > 0) {
    this.set_tzkcqi_k$(k, v);
  }
};
protoOf(Profile).text_qh1rkj_k$ = function (k, default_0) {
  var tmp0_elvis_lhs = this.texts_1.get_wei43m_k$(k);
  return tmp0_elvis_lhs == null ? default_0 : tmp0_elvis_lhs;
};
protoOf(Profile).setText_xh9g2p_k$ = function (k, v) {
  if (!(this.texts_1.get_wei43m_k$(k) === v)) {
    // Inline function 'kotlin.collections.set' call
    this.texts_1.put_4fpzoq_k$(k, v);
    // Inline function 'kotlin.collections.plusAssign' call
    this.dirtyTexts_1.add_utx5q5_k$(k);
    this.version_1 = this.version_1 + 1 | 0;
  }
};
protoOf(Profile).get_level_ium7h7_k$ = function () {
  return coerceAtLeast(convertToInt(this.get_6bo4tg_k$('level')), 1);
};
protoOf(Profile).get_coins_ipu6l5_k$ = function () {
  return this.get_6bo4tg_k$('coins');
};
protoOf(Profile).earn_ddvfjg_k$ = function (amount, reason) {
  if (compare(amount, new Long(0, 0)) <= 0)
    return Unit_instance;
  this.add_hmlg0p_k$('coins', amount);
  this.add_hmlg0p_k$('stat:moedas', amount);
  var tmp0 = this.ledger_1;
  var tmp0_elvis_lhs = this.ledger_1.get_wei43m_k$(reason);
  // Inline function 'kotlin.collections.set' call
  var value = add(tmp0_elvis_lhs == null ? new Long(0, 0) : tmp0_elvis_lhs, amount);
  tmp0.put_4fpzoq_k$(reason, value);
};
protoOf(Profile).spend_11zdr6_k$ = function (amount, reason) {
  if (compare(amount, new Long(0, 0)) < 0 || compare(this.get_coins_ipu6l5_k$(), amount) < 0)
    return false;
  this.add_hmlg0p_k$('coins', negate(amount));
  var tmp0 = this.ledger_1;
  var tmp0_elvis_lhs = this.ledger_1.get_wei43m_k$(reason);
  // Inline function 'kotlin.collections.set' call
  var value = subtract(tmp0_elvis_lhs == null ? new Long(0, 0) : tmp0_elvis_lhs, amount);
  tmp0.put_4fpzoq_k$(reason, value);
  return true;
};
protoOf(Profile).gainXp_4jqh79_k$ = function (amount) {
  var xp = add(this.get_6bo4tg_k$('xp'), amount);
  var up = 0;
  while (compare(xp, Rules_instance.xpFor_hy6g7b_k$(this.get_level_ium7h7_k$())) >= 0) {
    xp = subtract(xp, Rules_instance.xpFor_hy6g7b_k$(this.get_level_ium7h7_k$()));
    this.set_tzkcqi_k$('level', add(numberToLong(this.get_level_ium7h7_k$()), new Long(1, 0)));
    up = up + 1 | 0;
  }
  this.set_tzkcqi_k$('xp', xp);
  return up;
};
protoOf(Profile).weapon_d3fhlw_k$ = function () {
  var tmp0_safe_receiver = Catalog_getInstance().weaponById_1.get_wei43m_k$(this.text_qh1rkj_k$('weapon', 'vassoura'));
  var tmp;
  if (tmp0_safe_receiver == null) {
    tmp = null;
  } else {
    // Inline function 'kotlin.takeIf' call
    var tmp_0;
    if (this.hasWeapon_k4fhpg_k$(tmp0_safe_receiver.id_1)) {
      tmp_0 = tmp0_safe_receiver;
    } else {
      tmp_0 = null;
    }
    tmp = tmp_0;
  }
  var tmp1_elvis_lhs = tmp;
  return tmp1_elvis_lhs == null ? Catalog_getInstance().weapons_1.get_c1px32_k$(0) : tmp1_elvis_lhs;
};
protoOf(Profile).hasWeapon_k4fhpg_k$ = function (id) {
  return id === 'vassoura' || compare(this.get_6bo4tg_k$('wpn:' + id), new Long(0, 0)) > 0;
};
protoOf(Profile).weaponLevel_u9lgoi_k$ = function (id) {
  return coerceAtLeast(convertToInt(this.get_6bo4tg_k$('wpn:' + id)), 1);
};
protoOf(Profile).owns_c4gfm1_k$ = function (c) {
  return c.price_1 === 0 && c.cloth_1 === 0 || compare(this.get_6bo4tg_k$('own:' + c.id_1), new Long(0, 0)) > 0;
};
protoOf(Profile).look_q7c41x_k$ = function (slot) {
  return this.text_qh1rkj_k$('look:' + slot, getValue(Catalog_getInstance().defaultLook_1, slot));
};
protoOf(Profile).lookString_5h93m8_k$ = function () {
  var tmp = Catalog_getInstance().slots_1;
  return joinToString_0(tmp, ',', VOID, VOID, VOID, VOID, Profile$lookString$lambda(this));
};
protoOf(Profile).power_z3yzil_k$ = function (slot) {
  var id = this.text_qh1rkj_k$('power:' + slot, slot === 0 ? 'arroto' : this.get_level_ium7h7_k$() >= 3 ? 'turbo' : '');
  var tmp0_safe_receiver = Catalog_getInstance().powerById_1.get_wei43m_k$(id);
  var tmp;
  if (tmp0_safe_receiver == null) {
    tmp = null;
  } else {
    // Inline function 'kotlin.takeIf' call
    var tmp_0;
    if (tmp0_safe_receiver.minLevel_1 <= this.get_level_ium7h7_k$()) {
      tmp_0 = tmp0_safe_receiver;
    } else {
      tmp_0 = null;
    }
    tmp = tmp_0;
  }
  return tmp;
};
protoOf(Profile).maxHp_1pq170_k$ = function () {
  return 100.0 + imul_0(9, this.get_level_ium7h7_k$() - 1 | 0) + toNumber(multiply(numberToLong(14), this.get_6bo4tg_k$('upg:vida')));
};
protoOf(Profile).power_1rmcqt_k$ = function () {
  return (1 + 0.045 * (this.get_level_ium7h7_k$() - 1 | 0)) * (1 + 0.1 * toNumber(this.get_6bo4tg_k$('upg:forca')));
};
protoOf(Profile).weaponDamage_utd5sc_k$ = function (w) {
  return w.damage_1 * (1 + 0.14 * (this.weaponLevel_u9lgoi_k$(w.id_1) - 1 | 0)) * this.power_1rmcqt_k$();
};
protoOf(Profile).speed_1ta05j_k$ = function () {
  return 300.0 * (1 + 0.02 * toNumber(this.get_6bo4tg_k$('upg:pernas')));
};
protoOf(Profile).crit_1tmu2_k$ = function () {
  return 0.05 + 0.01 * toNumber(this.get_6bo4tg_k$('upg:sorte'));
};
protoOf(Profile).powerMul_e75im7_k$ = function () {
  return this.power_1rmcqt_k$() * (1 + 0.1 * toNumber(this.get_6bo4tg_k$('upg:poder')));
};
protoOf(Profile).toJson_edh1bx_k$ = function () {
  return json(Profile$toJson$lambda(this));
};
function Result(ok, message) {
  this.ok_1 = ok;
  this.message_1 = message;
}
function no($this, m) {
  return new Result(false, m);
}
function hasParts($this, p, need) {
  var tmp$ret$0;
  $l$block_0: {
    // Inline function 'kotlin.collections.all' call
    if (need.isEmpty_y1axqb_k$()) {
      tmp$ret$0 = true;
      break $l$block_0;
    }
    // Inline function 'kotlin.collections.iterator' call
    var _iterator__ex2g4s = need.get_entries_p20ztl_k$().iterator_jk1svi_k$();
    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
      var element = _iterator__ex2g4s.next_20eer_k$();
      // Inline function 'kotlin.collections.component1' call
      var k = element.get_key_18j28a_k$();
      // Inline function 'kotlin.collections.component2' call
      var q = element.get_value_j01efc_k$();
      if (!(compare(p.get_6bo4tg_k$('part:' + k), fromInt(q)) >= 0)) {
        tmp$ret$0 = false;
        break $l$block_0;
      }
    }
    tmp$ret$0 = true;
  }
  return tmp$ret$0;
}
function takeParts($this, p, need) {
  // Inline function 'kotlin.collections.forEach' call
  // Inline function 'kotlin.collections.iterator' call
  var _iterator__ex2g4s = need.get_entries_p20ztl_k$().iterator_jk1svi_k$();
  while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
    var element = _iterator__ex2g4s.next_20eer_k$();
    // Inline function 'kotlin.collections.component1' call
    var k = element.get_key_18j28a_k$();
    // Inline function 'kotlin.collections.component2' call
    var q = element.get_value_j01efc_k$();
    p.add_hmlg0p_k$('part:' + k, negate(fromInt(q)));
  }
  return Unit_instance;
}
function Rules() {
}
protoOf(Rules).xpFor_hy6g7b_k$ = function (level) {
  // Inline function 'kotlin.math.pow' call
  var tmp$ret$0 = Math.pow(level, 1.45);
  // Inline function 'kotlin.Long.plus' call
  var this_0 = numberToLong(45 * tmp$ret$0);
  return add(this_0, fromInt(15));
};
protoOf(Rules).upgradeCost_x12ev2_k$ = function (u, lvl) {
  var tmp;
  if (compare(lvl, fromInt(u.max_1)) >= 0) {
    tmp = new Long(-1, -1);
  } else {
    // Inline function 'kotlin.comparisons.minOf' call
    var b = new Long(120, 0);
    var tmp$ret$0 = compare(lvl, b) <= 0 ? lvl : b;
    // Inline function 'kotlin.math.pow' call
    var x = toNumber(tmp$ret$0);
    var tmp$ret$1 = Math.pow(1.17, x);
    tmp = numberToLong(u.baseCost_1 * tmp$ret$1);
  }
  return tmp;
};
protoOf(Rules).weaponUpCost_rr8rtn_k$ = function (w, lvl) {
  var tmp = 20 + w.price_1 * 0.35;
  // Inline function 'kotlin.comparisons.minOf' call
  var a = lvl - 1 | 0;
  // Inline function 'kotlin.math.pow' call
  var x = Math.min(a, 100);
  var tmp$ret$1 = Math.pow(1.22, x);
  return numberToLong(tmp * tmp$ret$1);
};
protoOf(Rules).weaponUpParts_r8o906_k$ = function (w, lvl) {
  // Inline function 'kotlin.collections.mapValues' call
  var this_0 = w.recipe_1.isEmpty_y1axqb_k$() ? mapOf(to('cabo', 1)) : w.recipe_1;
  // Inline function 'kotlin.collections.mapValuesTo' call
  var destination = LinkedHashMap_init_$Create$_0(mapCapacity(this_0.get_size_woubt6_k$()));
  // Inline function 'kotlin.collections.associateByTo' call
  var _iterator__ex2g4s = this_0.get_entries_p20ztl_k$().iterator_jk1svi_k$();
  while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
    var element = _iterator__ex2g4s.next_20eer_k$();
    var tmp = element.get_key_18j28a_k$();
    // Inline function 'kotlin.collections.component2' call
    var q = element.get_value_j01efc_k$();
    var tmp$ret$4 = q + ((lvl - 1 | 0) / 2 | 0) | 0;
    destination.put_4fpzoq_k$(tmp, tmp$ret$4);
  }
  return destination;
};
protoOf(Rules).act_fgbggu_k$ = function (p, action, arg, arg2) {
  switch (action) {
    case 'craft':
      var tmp1_elvis_lhs = Catalog_getInstance().weaponById_1.get_wei43m_k$(arg);
      var tmp;
      if (tmp1_elvis_lhs == null) {
        return no(this, 'Essa arma n\xE3o existe');
      } else {
        tmp = tmp1_elvis_lhs;
      }

      var w = tmp;
      if (p.hasWeapon_k4fhpg_k$(w.id_1))
        return no(this, 'Voc\xEA j\xE1 tem essa');
      if (p.get_level_ium7h7_k$() < w.minLevel_1)
        return no(this, 'Liberada no n\xEDvel ' + w.minLevel_1);
      if (!hasParts(this, p, w.recipe_1))
        return no(this, 'Faltam pe\xE7as');
      if (!p.spend_11zdr6_k$(fromInt(w.price_1), 'arma:' + w.id_1))
        return no(this, 'Faltam moedas');
      takeParts(this, p, w.recipe_1);
      p.set_tzkcqi_k$('wpn:' + w.id_1, new Long(1, 0));
      p.add_hmlg0p_k$('stat:armas', new Long(1, 0));
      p.setText_xh9g2p_k$('weapon', w.id_1);
      Missions_getInstance().event$default_mbqnkc_k$(p, 'craft', w.id_1, 1);
      return new Result(true, w.name_1 + ' pronta!');
    case 'boost':
      var tmp2_elvis_lhs = Catalog_getInstance().weaponById_1.get_wei43m_k$(arg);
      var tmp_0;
      if (tmp2_elvis_lhs == null) {
        return no(this, 'Essa arma n\xE3o existe');
      } else {
        tmp_0 = tmp2_elvis_lhs;
      }

      var w_0 = tmp_0;
      if (!p.hasWeapon_k4fhpg_k$(w_0.id_1))
        return no(this, 'Monte essa arma primeiro');
      var lvl = p.weaponLevel_u9lgoi_k$(w_0.id_1);
      var parts = this.weaponUpParts_r8o906_k$(w_0, lvl);
      if (!hasParts(this, p, parts))
        return no(this, 'Faltam pe\xE7as');
      if (!p.spend_11zdr6_k$(this.weaponUpCost_rr8rtn_k$(w_0, lvl), 'turbinar:' + w_0.id_1))
        return no(this, 'Faltam moedas');
      takeParts(this, p, parts);
      p.set_tzkcqi_k$('wpn:' + w_0.id_1, add(numberToLong(lvl), new Long(1, 0)));
      p.add_hmlg0p_k$('stat:turbinadas', new Long(1, 0));
      return new Result(true, w_0.name_1 + ' n\xEDvel ' + (lvl + 1 | 0) + '!');
    case 'weapon':
      if (Catalog_getInstance().weaponById_1.get_wei43m_k$(arg) == null || !p.hasWeapon_k4fhpg_k$(arg))
        return no(this, 'Voc\xEA n\xE3o tem essa arma');
      p.setText_xh9g2p_k$('weapon', arg);
      return new Result(true, '');
    case 'buy':
      var tmp3_elvis_lhs = Catalog_getInstance().cosmeticById_1.get_wei43m_k$(arg);
      var tmp_1;
      if (tmp3_elvis_lhs == null) {
        return no(this, 'Isso n\xE3o existe');
      } else {
        tmp_1 = tmp3_elvis_lhs;
      }

      var c = tmp_1;
      if (p.owns_c4gfm1_k$(c))
        return no(this, 'Voc\xEA j\xE1 tem');
      if (p.get_level_ium7h7_k$() < c.minLevel_1)
        return no(this, 'Liberado no n\xEDvel ' + c.minLevel_1);
      if (compare(p.get_6bo4tg_k$('part:retalho'), fromInt(c.cloth_1)) < 0)
        return no(this, 'Faltam retalhos');
      if (!p.spend_11zdr6_k$(fromInt(c.price_1), 'visual:' + c.id_1))
        return no(this, 'Faltam moedas');
      p.add_hmlg0p_k$('part:retalho', negate(fromInt(c.cloth_1)));
      p.set_tzkcqi_k$('own:' + c.id_1, new Long(1, 0));
      p.add_hmlg0p_k$('stat:roupas', new Long(1, 0));
      p.setText_xh9g2p_k$('look:' + c.slot_1, c.id_1);
      return new Result(true, c.name_1 + ' \xE9 seu!');
    case 'wear':
      var tmp4_elvis_lhs = Catalog_getInstance().cosmeticById_1.get_wei43m_k$(arg);
      var tmp_2;
      if (tmp4_elvis_lhs == null) {
        return no(this, 'Isso n\xE3o existe');
      } else {
        tmp_2 = tmp4_elvis_lhs;
      }

      var c_0 = tmp_2;
      if (!p.owns_c4gfm1_k$(c_0))
        return no(this, 'Voc\xEA ainda n\xE3o tem');
      p.setText_xh9g2p_k$('look:' + c_0.slot_1, c_0.id_1);
      return new Result(true, '');
    case 'upgrade':
      var tmp5_elvis_lhs = Catalog_getInstance().upgradeById_1.get_wei43m_k$(arg);
      var tmp_3;
      if (tmp5_elvis_lhs == null) {
        return no(this, 'Isso n\xE3o existe');
      } else {
        tmp_3 = tmp5_elvis_lhs;
      }

      var u = tmp_3;
      var cost = this.upgradeCost_x12ev2_k$(u, p.get_6bo4tg_k$('upg:' + arg));
      if (compare(cost, new Long(0, 0)) < 0)
        return no(this, 'J\xE1 est\xE1 no m\xE1ximo');
      if (!p.spend_11zdr6_k$(cost, 'melhoria:' + arg))
        return no(this, 'Faltam moedas');
      p.add_hmlg0p_k$('upg:' + arg, new Long(1, 0));
      return new Result(true, u.name_1 + ' subiu!');
    case 'claim':
      var tmp6_elvis_lhs = Catalog_getInstance().achievementById_1.get_wei43m_k$(arg);
      var tmp_4;
      if (tmp6_elvis_lhs == null) {
        return no(this, 'Isso n\xE3o existe');
      } else {
        tmp_4 = tmp6_elvis_lhs;
      }

      var a = tmp_4;
      var tier = convertToInt(p.get_6bo4tg_k$('ach:' + arg));
      if (compare(p.get_6bo4tg_k$(a.stat_1), Catalog_getInstance().achievementTarget_x7nshg_k$(a, tier)) < 0)
        return no(this, 'Ainda n\xE3o terminou');
      p.set_tzkcqi_k$('ach:' + arg, add(numberToLong(tier), new Long(1, 0)));
      p.earn_ddvfjg_k$(Catalog_getInstance().achievementReward_lottnu_k$(a, tier), 'conquista:' + arg);
      return new Result(true, '+' + Catalog_getInstance().achievementReward_lottnu_k$(a, tier).toString() + ' moedas');
    case 'power':
      var tmp7_elvis_lhs = Catalog_getInstance().powerById_1.get_wei43m_k$(arg);
      var tmp_5;
      if (tmp7_elvis_lhs == null) {
        return no(this, 'Esse poder n\xE3o existe');
      } else {
        tmp_5 = tmp7_elvis_lhs;
      }

      var pw = tmp_5;
      if (p.get_level_ium7h7_k$() < pw.minLevel_1)
        return no(this, 'Liberado no n\xEDvel ' + pw.minLevel_1);
      var slot = arg2 === '1' ? 1 : 0;
      var other = 1 - slot | 0;
      var tmp10_safe_receiver = p.power_z3yzil_k$(other);
      if ((tmp10_safe_receiver == null ? null : tmp10_safe_receiver.id_1) === arg) {
        var tmp_6 = 'power:' + other;
        var tmp8_safe_receiver = p.power_z3yzil_k$(slot);
        var tmp9_elvis_lhs = tmp8_safe_receiver == null ? null : tmp8_safe_receiver.id_1;
        p.setText_xh9g2p_k$(tmp_6, tmp9_elvis_lhs == null ? '' : tmp9_elvis_lhs);
      }

      p.setText_xh9g2p_k$('power:' + slot, arg);
      return new Result(true, '');
    case 'swapjob':
      var tmp11_safe_receiver = toIntOrNull(arg);
      var tmp_7;
      if (tmp11_safe_receiver == null) {
        tmp_7 = null;
      } else {
        // Inline function 'kotlin.takeIf' call
        var tmp_8;
        if (0 <= tmp11_safe_receiver ? tmp11_safe_receiver <= 2 : false) {
          tmp_8 = tmp11_safe_receiver;
        } else {
          tmp_8 = null;
        }
        tmp_7 = tmp_8;
      }

      var tmp12_elvis_lhs = tmp_7;
      var tmp_9;
      if (tmp12_elvis_lhs == null) {
        return no(this, 'Miss\xE3o inv\xE1lida');
      } else {
        tmp_9 = tmp12_elvis_lhs;
      }

      var s = tmp_9;
      if (!p.spend_11zdr6_k$(new Long(5, 0), 'troca_bico'))
        return no(this, 'Faltam moedas');
      Missions_getInstance().nextJob_9u6zlg_k$(p, s);
      return new Result(true, 'Miss\xE3o trocada');
    case 'tutorial':
      var tmp13_elvis_lhs = toLongOrNull(arg);
      var tmp_10;
      if (tmp13_elvis_lhs == null) {
        return no(this, 'Passo inv\xE1lido');
      } else {
        tmp_10 = tmp13_elvis_lhs;
      }

      var step = tmp_10;
      p.max_1nc7us_k$('tut', coerceIn_0(step, new Long(0, 0), new Long(99, 0)));
      return new Result(true, '');
  }
  return no(this, 'A\xE7\xE3o desconhecida');
};
var Rules_instance;
function Rules_getInstance() {
  return Rules_instance;
}
function isNight(now) {
  // Inline function 'kotlin.Long.rem' call
  var this_0 = divide(now, new Long(10800000, 0));
  var tmp$ret$0 = modulo(this_0, fromInt(2));
  return equalsLong(tmp$ret$0, new Long(1, 0));
}
function Player(p, x, y) {
  this.p_1 = p;
  this.x_1 = x;
  this.y_1 = y;
  this.z_1 = 0.0;
  this.level_1 = 0;
  this.ang_1 = 0.6;
  this.hp_1 = this.p_1.maxHp_1pq170_k$();
  this.path_1 = emptyList();
  this.step_1 = 0;
  this.moving_1 = false;
  this.climbing_1 = false;
  this.falling_1 = false;
  this.target_1 = 0;
  this.aimHead_1 = false;
  this.cd_1 = 0.0;
  this.attackT_1 = 0.0;
  this.attacks_1 = 0;
  this.dashT_1 = 0.0;
  this.dashCd_1 = 0.0;
  this.dashA_1 = 0.0;
  this.hurtT_1 = 0.0;
  this.dodged_1 = false;
  this.downT_1 = -1.0;
  this.reviveT_1 = 0.0;
  var tmp = this;
  // Inline function 'kotlin.doubleArrayOf' call
  tmp.powerCd_1 = new Float64Array([0.0, 0.0]);
  this.turbo_1 = 0.0;
  this.bubble_1 = 0.0;
  this.combo_1 = 0;
  this.comboT_1 = 0.0;
  this.chestT_1 = 0.0;
  this.chest_1 = -1;
  this.emote_1 = 0;
  this.emoteT_1 = 0.0;
  this.walked_1 = 0.0;
  this.lastRoof_1 = -1;
  this.calm_1 = 0.0;
  this.trail_1 = ArrayList_init_$Create$();
  this.sentVersion_1 = -1;
  this.profileT_1 = 0.0;
  this.rosterDirty_1 = true;
}
protoOf(Player).get_id_kntnx8_k$ = function () {
  return this.p_1.id_1;
};
protoOf(Player).get_alive_iooomc_k$ = function () {
  return this.downT_1 < 0;
};
function Enemy(id, k, lvl, x, y, level, skin, mod) {
  mod = mod === VOID ? 0 : mod;
  this.id_1 = id;
  this.k_1 = k;
  this.lvl_1 = lvl;
  this.x_1 = x;
  this.y_1 = y;
  this.level_1 = level;
  this.skin_1 = skin;
  this.mod_1 = mod;
  this.size_1 = this.mod_1 === 3 ? 1.35 : 1.0;
  this.maxHp_1 = this.k_1.hp_1 * Balance_instance.enemyHp_vfm448_k$(this.lvl_1) * (this.mod_1 === 3 ? 2.3 : this.mod_1 === 2 ? 0.85 : 1.0);
  this.hp_1 = this.maxHp_1;
  this.dmg_1 = this.k_1.damage_1 * Balance_instance.enemyDamage_s0u36n_k$(this.lvl_1) * (this.mod_1 === 3 ? 1.35 : 1.0);
  this.speed_1 = this.k_1.speed_1 * Balance_instance.enemySpeed_golxw9_k$(this.lvl_1) * (this.mod_1 === 2 ? 1.55 : this.mod_1 === 3 ? 0.85 : 1.0);
  this.armor_1 = this.mod_1 === 1 ? 2 : 0;
  this.z_1 = 0.0;
  this.ang_1 = 1.5;
  this.state_1 = 0;
  this.t_1 = 0.0;
  this.cd_1 = 0.6;
  this.hurt_1 = 0.0;
  this.frozen_1 = 0.0;
  this.resist_1 = 0.0;
  this.burn_1 = 0.0;
  this.burnDmg_1 = 0.0;
  this.kx_1 = 0.0;
  this.ky_1 = 0.0;
  this.wander_1 = 0.0;
  this.wa_1 = 0.0;
  this.walking_1 = false;
  this.path_1 = emptyList();
  this.step_1 = 0;
  this.pathT_1 = 0.0;
  this.lastHit_1 = '';
  this.lastWeapon_1 = '';
  this.tx_1 = 0.0;
  this.ty_1 = 0.0;
  this.plan_1 = 0;
  this.hordeId_1 = 0;
  this.climbing_1 = false;
}
protoOf(Enemy).get_height_e7t92o_k$ = function () {
  return this.k_1.height_1 * this.size_1;
};
protoOf(Enemy).get_width_j0q4yl_k$ = function () {
  return this.k_1.width_1 * this.size_1;
};
protoOf(Enemy).get_dead_woknfx_k$ = function () {
  return this.hp_1 <= 0;
};
function Shot(id, kind, owner, weapon, x, y, z, vx, vy, vz, life, dmg, aoe, fx, head, target) {
  this.id_1 = id;
  this.kind_1 = kind;
  this.owner_1 = owner;
  this.weapon_1 = weapon;
  this.x_1 = x;
  this.y_1 = y;
  this.z_1 = z;
  this.vx_1 = vx;
  this.vy_1 = vy;
  this.vz_1 = vz;
  this.life_1 = life;
  this.dmg_1 = dmg;
  this.aoe_1 = aoe;
  this.fx_1 = fx;
  this.head_1 = head;
  this.target_1 = target;
  this.hit_1 = HashSet_init_$Create$();
  this.back_1 = false;
}
protoOf(Shot).get_g_1mhr5q_k$ = function () {
  return this.kind_1 === 'lob' || this.kind_1 === 'elob';
};
function Pickup(id, kind, x, y, z, floor, vx, vy, vz, life) {
  this.id_1 = id;
  this.kind_1 = kind;
  this.x_1 = x;
  this.y_1 = y;
  this.z_1 = z;
  this.floor_1 = floor;
  this.vx_1 = vx;
  this.vy_1 = vy;
  this.vz_1 = vz;
  this.life_1 = life;
}
function Survivor(id, skin, x, y, z, leader) {
  this.id_1 = id;
  this.skin_1 = skin;
  this.x_1 = x;
  this.y_1 = y;
  this.z_1 = z;
  this.leader_1 = leader;
}
function Decoy(owner, x, y, z, life) {
  this.owner_1 = owner;
  this.x_1 = x;
  this.y_1 = y;
  this.z_1 = z;
  this.life_1 = life;
}
function Zone(owner, x, y, z, r, life, dps, tick) {
  tick = tick === VOID ? 0.0 : tick;
  this.owner_1 = owner;
  this.x_1 = x;
  this.y_1 = y;
  this.z_1 = z;
  this.r_1 = r;
  this.life_1 = life;
  this.dps_1 = dps;
  this.tick_1 = tick;
}
function Balance() {
}
protoOf(Balance).enemyHp_vfm448_k$ = function (l) {
  var tmp = 1 + 0.24 * (l - 1 | 0);
  // Inline function 'kotlin.math.pow' call
  var x = coerceAtMost_0(l - 1 | 0, 120);
  return tmp * Math.pow(1.026, x);
};
protoOf(Balance).enemyDamage_s0u36n_k$ = function (l) {
  return 1.1 + 0.15 * (l - 1 | 0);
};
protoOf(Balance).enemySpeed_golxw9_k$ = function (l) {
  // Inline function 'kotlin.math.min' call
  var b = 1.05 + 0.012 * (l - 1 | 0);
  return Math.min(1.4, b);
};
protoOf(Balance).special_m4f8u7_k$ = function (l) {
  return coerceIn((l - 3 | 0) * 0.024, 0.0, 0.4);
};
protoOf(Balance).crowd_kdbw46_k$ = function (l, tide, night) {
  var tmp = 7.5 + 6.5 * tide;
  // Inline function 'kotlin.math.min' call
  var b = l * 0.3;
  var tmp$ret$0 = Math.min(8.0, b);
  return numberToInt((tmp + tmp$ret$0) * (night ? 1.35 : 1.0));
};
var Balance_instance;
function Balance_getInstance() {
  return Balance_instance;
}
function next($this) {
  var _unary__edvuaz = $this.ids_1;
  $this.ids_1 = _unary__edvuaz + 1 | 0;
  return _unary__edvuaz;
}
function Horde(id, x, y, wave, left, here) {
  here = here === VOID ? HashSet_init_$Create$() : here;
  this.id_1 = id;
  this.x_1 = x;
  this.y_1 = y;
  this.wave_1 = wave;
  this.left_1 = left;
  this.here_1 = here;
}
function Ev(x, y, to, write) {
  this.x_1 = x;
  this.y_1 = y;
  this.to_1 = to;
  this.write_1 = write;
}
function ev($this, x, y, to, write) {
  to = to === VOID ? null : to;
  var tmp0 = $this.events_1;
  // Inline function 'kotlin.collections.plusAssign' call
  var element = new Ev(x, y, to, write);
  tmp0.add_utx5q5_k$(element);
}
function toast($this, to, kind, text, extra) {
  extra = extra === VOID ? '' : extra;
  return ev($this, 0.0, 0.0, to, World$toast$lambda(kind, text, extra));
}
function dist($this, ax, ay, bx, by) {
  var tmp0 = ax - bx;
  // Inline function 'kotlin.math.hypot' call
  var y = ay - by;
  return hypot(tmp0, y);
}
function away($this, from, to) {
  var d = to - from;
  while (d > 3.141592653589793)
    d = d - 2 * 3.141592653589793;
  while (d < -3.141592653589793)
    d = d + 2 * 3.141592653589793;
  return d;
}
function teleport($this, pl, b) {
  pl.x_1 = b.x_1 + 20;
  pl.y_1 = b.y_1 + 110;
  pl.z_1 = 0.0;
  pl.level_1 = 0;
  pl.path_1 = emptyList();
  pl.moving_1 = false;
  pl.climbing_1 = false;
  pl.falling_1 = false;
  pl.trail_1.clear_j9egeb_k$();
}
function num($this, a, i) {
  var tmp0_safe_receiver = getOrNull(a, i);
  var tmp1_safe_receiver = tmp0_safe_receiver == null ? null : toDoubleOrNull(tmp0_safe_receiver);
  var tmp;
  if (tmp1_safe_receiver == null) {
    tmp = null;
  } else {
    // Inline function 'kotlin.takeIf' call
    var tmp_0;
    if (!isNaN_0(tmp1_safe_receiver) && !isInfinite(tmp1_safe_receiver)) {
      tmp_0 = tmp1_safe_receiver;
    } else {
      tmp_0 = null;
    }
    tmp = tmp_0;
  }
  return tmp;
}
function goTo($this, pl, x, y, z) {
  var lv = $this.map_1.levelAt_gvyl1r_k$(x, y, z);
  if (pl.climbing_1 || pl.falling_1) {
    var tmp0_elvis_lhs = getOrNull(pl.path_1, pl.step_1);
    var tmp;
    if (tmp0_elvis_lhs == null) {
      return Unit_instance;
    } else {
      tmp = tmp0_elvis_lhs;
    }
    var cur = tmp;
    pl.path_1 = plus(listOf(cur), $this.map_1.path$default_oyzfng_k$(cur.level_1, cur.x_1, cur.y_1, lv, x, y));
    pl.step_1 = 0;
    return Unit_instance;
  }
  var w = $this.map_1.path$default_oyzfng_k$(pl.level_1, pl.x_1, pl.y_1, lv, x, y);
  // Inline function 'kotlin.collections.isNotEmpty' call
  if (!w.isEmpty_y1axqb_k$()) {
    pl.path_1 = w;
    pl.step_1 = 0;
    pl.moving_1 = true;
  }
}
function stepPlayer($this, pl, dt) {
  var p = pl.p_1;
  pl.cd_1 = pl.cd_1 - dt;
  pl.attackT_1 = pl.attackT_1 - dt;
  pl.dashCd_1 = pl.dashCd_1 - dt;
  pl.hurtT_1 = pl.hurtT_1 - dt;
  pl.turbo_1 = pl.turbo_1 - dt;
  pl.bubble_1 = pl.bubble_1 - dt;
  pl.emoteT_1 = pl.emoteT_1 - dt;
  pl.calm_1 = pl.calm_1 + dt;
  var inductionVariable = 0;
  if (inductionVariable <= 1)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      // Inline function 'kotlin.math.max' call
      var b = pl.powerCd_1[i] - dt;
      var tmp$ret$0 = Math.max(0.0, b);
      pl.powerCd_1[i] = tmp$ret$0;
    }
     while (inductionVariable <= 1);
  if (pl.combo_1 > 0) {
    pl.comboT_1 = pl.comboT_1 - dt;
    if (pl.comboT_1 <= 0)
      pl.combo_1 = 0;
  }
  if (!pl.get_alive_iooomc_k$()) {
    pl.downT_1 = pl.downT_1 + dt;
    var tmp0 = $this.players_1.get_values_ksazhn_k$();
    var tmp$ret$1;
    $l$block: {
      // Inline function 'kotlin.collections.firstOrNull' call
      var _iterator__ex2g4s = tmp0.iterator_jk1svi_k$();
      while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
        var element = _iterator__ex2g4s.next_20eer_k$();
        var tmp;
        if (!(element === pl) && element.get_alive_iooomc_k$() && dist($this, element.x_1, element.y_1, pl.x_1, pl.y_1) < 105) {
          // Inline function 'kotlin.math.abs' call
          var x = element.z_1 - pl.z_1;
          tmp = Math.abs(x) < 40;
        } else {
          tmp = false;
        }
        if (tmp) {
          tmp$ret$1 = element;
          break $l$block;
        }
      }
      tmp$ret$1 = null;
    }
    var helper = tmp$ret$1;
    if (!(helper == null)) {
      pl.reviveT_1 = pl.reviveT_1 + dt;
      if (pl.reviveT_1 >= 1.6) {
        pl.downT_1 = -1.0;
        pl.hp_1 = p.maxHp_1pq170_k$() * 0.6;
        pl.bubble_1 = 1.5;
        helper.p_1.add_hmlg0p_k$('stat:levantadas', new Long(1, 0));
        helper.p_1.earn_ddvfjg_k$(new Long(3, 0), 'ajuda');
        var tmp_0 = pl.x_1;
        var tmp_1 = pl.y_1;
        ev($this, tmp_0, tmp_1, VOID, World$stepPlayer$lambda(pl, helper));
        return Unit_instance;
      }
    } else {
      var tmp_2 = pl;
      // Inline function 'kotlin.math.max' call
      var b_0 = pl.reviveT_1 - dt;
      tmp_2.reviveT_1 = Math.max(0.0, b_0);
    }
    if (pl.downT_1 > 6 && helper == null) {
      // Inline function 'kotlin.collections.filter' call
      var tmp0_0 = $this.map_1.bases_1;
      // Inline function 'kotlin.collections.filterTo' call
      var destination = ArrayList_init_$Create$();
      var _iterator__ex2g4s_0 = tmp0_0.iterator_jk1svi_k$();
      while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
        var element_0 = _iterator__ex2g4s_0.next_20eer_k$();
        if (compare(p.get_6bo4tg_k$('base:' + element_0.id_1), new Long(0, 0)) > 0) {
          destination.add_utx5q5_k$(element_0);
        }
      }
      var tmp$ret$8;
      $l$block_1: {
        // Inline function 'kotlin.collections.minByOrNull' call
        var iterator = destination.iterator_jk1svi_k$();
        if (!iterator.hasNext_bitz1p_k$()) {
          tmp$ret$8 = null;
          break $l$block_1;
        }
        var minElem = iterator.next_20eer_k$();
        if (!iterator.hasNext_bitz1p_k$()) {
          tmp$ret$8 = minElem;
          break $l$block_1;
        }
        var it = minElem;
        var minValue = dist($this, it.x_1, it.y_1, pl.x_1, pl.y_1);
        do {
          var e = iterator.next_20eer_k$();
          var v = dist($this, e.x_1, e.y_1, pl.x_1, pl.y_1);
          if (compareTo(minValue, v) > 0) {
            minElem = e;
            minValue = v;
          }
        }
         while (iterator.hasNext_bitz1p_k$());
        tmp$ret$8 = minElem;
      }
      var tmp0_elvis_lhs = tmp$ret$8;
      var b_1 = tmp0_elvis_lhs == null ? $this.map_1.bases_1.get_c1px32_k$(0) : tmp0_elvis_lhs;
      teleport($this, pl, b_1);
      pl.downT_1 = -1.0;
      pl.hp_1 = p.maxHp_1pq170_k$();
      pl.bubble_1 = 2.0;
      var tmp_3 = pl.x_1;
      var tmp_4 = pl.y_1;
      ev($this, tmp_3, tmp_4, VOID, World$stepPlayer$lambda_0(pl));
    }
    return Unit_instance;
  }
  var bx = pl.x_1;
  var by = pl.y_1;
  var speed = p.speed_1ta05j_k$() * (pl.turbo_1 > 0 ? 1.55 : 1.0);
  if (pl.dashT_1 > 0) {
    pl.dashT_1 = pl.dashT_1 - dt;
    // Inline function 'kotlin.math.cos' call
    var x_0 = pl.dashA_1;
    var tmp_5 = Math.cos(x_0) * 980 * dt;
    // Inline function 'kotlin.math.sin' call
    var x_1 = pl.dashA_1;
    var tmp$ret$12 = Math.sin(x_1);
    shove($this, pl, tmp_5, tmp$ret$12 * 980 * dt);
  } else {
    follow($this, pl, speed, dt);
  }
  fight($this, pl);
  pl.walked_1 = pl.walked_1 + dist($this, pl.x_1, pl.y_1, bx, by);
  if (pl.walked_1 > 100) {
    p.add_hmlg0p_k$('stat:metros', numberToLong(pl.walked_1 / 100));
    pl.walked_1 = pl.walked_1 % 100.0;
  }
  var tmp_6;
  if (pl.trail_1.isEmpty_y1axqb_k$()) {
    tmp_6 = true;
  } else {
    var tmp_7 = dist($this, last(pl.trail_1)[0], last(pl.trail_1)[1], pl.x_1, pl.y_1);
    // Inline function 'kotlin.math.abs' call
    var x_2 = last(pl.trail_1)[2] - pl.z_1;
    tmp_6 = tmp_7 + Math.abs(x_2) > 18;
  }
  if (tmp_6) {
    // Inline function 'kotlin.doubleArrayOf' call
    var tmp$ret$14 = new Float64Array([pl.x_1, pl.y_1, pl.z_1]);
    pl.trail_1.add_utx5q5_k$(tmp$ret$14);
    if (pl.trail_1.get_size_woubt6_k$() > 60) {
      pl.trail_1.removeAt_6niowx_k$(0);
    }
  }
  var d = $this.map_1.districtAt_cjcich_k$(pl.x_1, pl.y_1);
  if (equalsLong(p.get_6bo4tg_k$('dist:' + d), new Long(0, 0))) {
    p.set_tzkcqi_k$('dist:' + d, new Long(1, 0));
    p.add_hmlg0p_k$('stat:bairros', new Long(1, 0));
    p.earn_ddvfjg_k$(new Long(5, 0), 'bairro');
    toast($this, p.id_1, 'place', $this.map_1.districts_1.get_c1px32_k$(d).name_1);
  }
  story($this, pl, 'district', '' + d, 1);
  var base = $this.map_1.nearestBase_38dbv3_k$(pl.x_1, pl.y_1);
  if (pl.level_1 === 0 && dist($this, base.x_1, base.y_1, pl.x_1, pl.y_1) < 330.0) {
    if (equalsLong(p.get_6bo4tg_k$('base:' + base.id_1), new Long(0, 0))) {
      p.set_tzkcqi_k$('base:' + base.id_1, new Long(1, 0));
      toast($this, p.id_1, 'base', base.name_1);
    }
    p.set_tzkcqi_k$('lastBase', fromInt(base.id_1));
    if (pl.hp_1 < p.maxHp_1pq170_k$()) {
      var tmp_8 = pl;
      var tmp0_1 = p.maxHp_1pq170_k$();
      // Inline function 'kotlin.math.min' call
      var b_2 = pl.hp_1 + p.maxHp_1pq170_k$() * 0.16 * dt;
      tmp_8.hp_1 = Math.min(tmp0_1, b_2);
    }
  } else if (pl.calm_1 > 7 && pl.hp_1 < p.maxHp_1pq170_k$() * 0.6) {
    pl.hp_1 = pl.hp_1 + p.maxHp_1pq170_k$() * 0.025 * dt;
  }
  if (pl.level_1 > 0 && !pl.climbing_1 && !pl.falling_1 && !(pl.lastRoof_1 === pl.level_1)) {
    pl.lastRoof_1 = pl.level_1;
    if (equalsLong(p.get_6bo4tg_k$('roof:' + pl.level_1), new Long(0, 0))) {
      p.set_tzkcqi_k$('roof:' + pl.level_1, new Long(1, 0));
      p.add_hmlg0p_k$('stat:telhados', new Long(1, 0));
      p.earn_ddvfjg_k$(new Long(2, 0), 'telhado');
      var tmp_9 = pl.x_1;
      var tmp_10 = pl.y_1;
      ev($this, tmp_9, tmp_10, p.id_1, World$stepPlayer$lambda_1(pl));
    }
    fire($this, pl, 'roof', '', 1);
  }
  chests($this, pl, dt);
}
function shove($this, pl, dx, dy) {
  if (pl.level_1 > 0) {
    var c = $this.map_1.clampRoof_5givqv_k$(pl.level_1, pl.x_1 + dx, pl.y_1 + dy);
    pl.x_1 = c[0];
    pl.y_1 = c[1];
    return Unit_instance;
  }
  if (!$this.map_1.isBlocked_2ybxk2_k$(pl.x_1 + dx, pl.y_1 + dy)) {
    pl.x_1 = pl.x_1 + dx;
    pl.y_1 = pl.y_1 + dy;
  } else if (!$this.map_1.isBlocked_2ybxk2_k$(pl.x_1 + dx, pl.y_1)) {
    pl.x_1 = pl.x_1 + dx;
  } else if (!$this.map_1.isBlocked_2ybxk2_k$(pl.x_1, pl.y_1 + dy)) {
    pl.y_1 = pl.y_1 + dy;
  }
}
function follow($this, pl, speed, dt) {
  if (!pl.moving_1)
    return Unit_instance;
  var left = dt;
  while (left > 1.0E-6 && pl.step_1 < pl.path_1.get_size_woubt6_k$()) {
    var w = pl.path_1.get_c1px32_k$(pl.step_1);
    var dx = w.x_1 - pl.x_1;
    var dy = w.y_1 - pl.y_1;
    var dz = w.z_1 - pl.z_1;
    pl.climbing_1 = w.move_1.equals(Move_LADDER_getInstance());
    pl.falling_1 = w.move_1.equals(Move_DROP_getInstance());
    var v;
    switch (w.move_1.ordinal_1) {
      case 1:
        v = speed * 1.1;
        break;
      case 2:
        v = 760.0;
        break;
      default:
        v = speed;
        break;
    }
    // Inline function 'kotlin.math.sqrt' call
    var x = dx * dx + dy * dy + dz * dz;
    var len = Math.sqrt(x);
    var s = v * left;
    var tmp;
    if (w.move_1.equals(Move_WALK_getInstance())) {
      // Inline function 'kotlin.math.hypot' call
      tmp = hypot(dx, dy) > 3;
    } else {
      tmp = false;
    }
    if (tmp) {
      var tmp_0 = pl;
      // Inline function 'kotlin.math.atan2' call
      tmp_0.ang_1 = Math.atan2(dy, dx);
    } else {
      if (w.move_1.equals(Move_LADDER_getInstance()))
        pl.ang_1 = -3.141592653589793 / 2;
    }
    if (s >= len) {
      left = left - len / v;
      pl.x_1 = w.x_1;
      pl.y_1 = w.y_1;
      pl.z_1 = w.z_1;
      pl.level_1 = w.level_1;
      pl.climbing_1 = false;
      pl.falling_1 = false;
      pl.step_1 = pl.step_1 + 1 | 0;
    } else {
      pl.x_1 = pl.x_1 + dx / len * s;
      pl.y_1 = pl.y_1 + dy / len * s;
      pl.z_1 = pl.z_1 + dz / len * s;
      left = 0.0;
    }
  }
  if (pl.step_1 >= pl.path_1.get_size_woubt6_k$()) {
    pl.moving_1 = false;
    pl.climbing_1 = false;
    pl.falling_1 = false;
  }
}
function reach($this, w, e) {
  return w.range_1 + (w.kind_1.equals(WeaponKind_MELEE_getInstance()) ? e.get_width_j0q4yl_k$() * 0.4 : 0.0);
}
function tall($this, w) {
  switch (w.kind_1.ordinal_1) {
    case 0:
    case 1:
      return 95.0;
    case 4:
    case 5:
      return 120.0;
    default:
      return 420.0;
  }
}
function inRange($this, pl, e, w) {
  var tmp;
  if (dist($this, e.x_1, e.y_1, pl.x_1, pl.y_1) <= reach($this, w, e)) {
    // Inline function 'kotlin.math.abs' call
    var x = e.z_1 - pl.z_1;
    tmp = Math.abs(x) <= tall($this, w);
  } else {
    tmp = false;
  }
  return tmp;
}
function facing($this, pl, e, half) {
  var tmp;
  var tmp_0 = pl.ang_1;
  var tmp0 = e.y_1 - pl.y_1;
  // Inline function 'kotlin.math.atan2' call
  var x = e.x_1 - pl.x_1;
  var tmp$ret$0 = Math.atan2(tmp0, x);
  // Inline function 'kotlin.math.abs' call
  var x_0 = away($this, tmp_0, tmp$ret$0);
  if (Math.abs(x_0) < half) {
    tmp = true;
  } else {
    tmp = dist($this, e.x_1, e.y_1, pl.x_1, pl.y_1) < 60;
  }
  return tmp;
}
function offLine($this, pl, e) {
  var dx = e.x_1 - pl.x_1;
  var dy = e.y_1 - pl.y_1;
  // Inline function 'kotlin.math.cos' call
  var x = pl.ang_1;
  var tmp = dx * Math.cos(x);
  // Inline function 'kotlin.math.sin' call
  var x_0 = pl.ang_1;
  var along = tmp + dy * Math.sin(x_0);
  var tmp_0;
  if (along < -30) {
    tmp_0 = 1.0E9;
  } else {
    var tmp_1 = -dx;
    // Inline function 'kotlin.math.sin' call
    var x_1 = pl.ang_1;
    var tmp_2 = tmp_1 * Math.sin(x_1);
    // Inline function 'kotlin.math.cos' call
    var x_2 = pl.ang_1;
    // Inline function 'kotlin.math.abs' call
    var x_3 = tmp_2 + dy * Math.cos(x_2);
    tmp_0 = Math.abs(x_3);
  }
  return tmp_0;
}
function fight($this, pl) {
  var w = pl.p_1.weapon_d3fhlw_k$();
  var tmp;
  if (!(pl.target_1 === 0)) {
    var tmp0 = $this.enemies_1;
    var tmp$ret$0;
    $l$block: {
      // Inline function 'kotlin.collections.firstOrNull' call
      var _iterator__ex2g4s = tmp0.iterator_jk1svi_k$();
      while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
        var element = _iterator__ex2g4s.next_20eer_k$();
        if (element.id_1 === pl.target_1 && !element.get_dead_woknfx_k$()) {
          tmp$ret$0 = element;
          break $l$block;
        }
      }
      tmp$ret$0 = null;
    }
    tmp = tmp$ret$0;
  } else {
    tmp = null;
  }
  var t = {_v: tmp};
  if (t._v == null && !(pl.target_1 === 0)) {
    pl.target_1 = 0;
    pl.aimHead_1 = false;
  }
  if (!(t._v == null) && !inRange($this, pl, t._v, w)) {
    if (!pl.climbing_1 && !pl.falling_1 && pl.dashT_1 <= 0) {
      if (t._v.level_1 === pl.level_1 && (pl.level_1 > 0 || $this.map_1.clear_c77o7h_k$(pl.x_1, pl.y_1, t._v.x_1, t._v.y_1))) {
        var tmp0_0 = pl.y_1 - t._v.y_1;
        // Inline function 'kotlin.math.atan2' call
        var x = pl.x_1 - t._v.x_1;
        var a = Math.atan2(tmp0_0, x);
        var s = reach($this, w, t._v) * 0.8;
        var tmp_0 = pl;
        var tmp_1 = t._v.x_1;
        // Inline function 'kotlin.math.cos' call
        var tmp_2 = tmp_1 + Math.cos(a) * s;
        var tmp_3 = t._v.y_1;
        // Inline function 'kotlin.math.sin' call
        var tmp$ret$4 = Math.sin(a);
        tmp_0.path_1 = listOf(new Waypoint(tmp_2, tmp_3 + tmp$ret$4 * s, pl.z_1, Move_WALK_getInstance(), pl.level_1));
        pl.step_1 = 0;
        pl.moving_1 = true;
      } else if (!pl.moving_1) {
        goTo($this, pl, t._v.x_1, t._v.y_1, $this.map_1.heightOf_dgjj5y_k$(t._v.level_1));
      }
    }
    t._v = null;
  } else if (!(t._v == null) && pl.moving_1 && !w.kind_1.equals(WeaponKind_SPIN_getInstance()) && !pl.climbing_1 && !pl.falling_1)
    pl.moving_1 = false;
  if (t._v == null) {
    // Inline function 'kotlin.collections.filter' call
    var tmp0_1 = $this.enemies_1;
    // Inline function 'kotlin.collections.filterTo' call
    var destination = ArrayList_init_$Create$();
    var _iterator__ex2g4s_0 = tmp0_1.iterator_jk1svi_k$();
    while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
      var element_0 = _iterator__ex2g4s_0.next_20eer_k$();
      if (!element_0.get_dead_woknfx_k$() && inRange($this, pl, element_0, w)) {
        destination.add_utx5q5_k$(element_0);
      }
    }
    var tmp$ret$8;
    $l$block_1: {
      // Inline function 'kotlin.collections.minByOrNull' call
      var iterator = destination.iterator_jk1svi_k$();
      if (!iterator.hasNext_bitz1p_k$()) {
        tmp$ret$8 = null;
        break $l$block_1;
      }
      var minElem = iterator.next_20eer_k$();
      if (!iterator.hasNext_bitz1p_k$()) {
        tmp$ret$8 = minElem;
        break $l$block_1;
      }
      var it = minElem;
      var minValue = dist($this, it.x_1, it.y_1, pl.x_1, pl.y_1);
      do {
        var e = iterator.next_20eer_k$();
        var v = dist($this, e.x_1, e.y_1, pl.x_1, pl.y_1);
        if (compareTo(minValue, v) > 0) {
          minElem = e;
          minValue = v;
        }
      }
       while (iterator.hasNext_bitz1p_k$());
      tmp$ret$8 = minElem;
    }
    t._v = tmp$ret$8;
  }
  if (t._v == null || pl.cd_1 > 0 || pl.climbing_1 || pl.falling_1 || pl.dashT_1 > 0)
    return Unit_instance;
  var head = pl.aimHead_1 && t._v.id_1 === pl.target_1;
  var tmp_4 = pl;
  var tmp0_2 = t._v.y_1 - pl.y_1;
  // Inline function 'kotlin.math.atan2' call
  var x_0 = t._v.x_1 - pl.x_1;
  tmp_4.ang_1 = Math.atan2(tmp0_2, x_0);
  pl.cd_1 = w.cooldown_1 / (pl.turbo_1 > 0 ? 1.7 : 1.0);
  var tmp_5 = pl;
  // Inline function 'kotlin.math.min' call
  var b = w.cooldown_1;
  tmp_5.attackT_1 = Math.min(0.28, b);
  pl.attacks_1 = pl.attacks_1 + 1 | 0;
  var dmg = pl.p_1.weaponDamage_utd5sc_k$(w);
  var aimZ = t._v.z_1 + t._v.get_height_e7t92o_k$() * (head ? 0.85 : 0.5);
  var tmp_6 = pl.x_1;
  var tmp_7 = pl.y_1;
  ev($this, tmp_6, tmp_7, VOID, World$fight$lambda(pl, w, t, aimZ));
  var tmp_8 = pl.x_1;
  // Inline function 'kotlin.math.cos' call
  var x_1 = pl.ang_1;
  var hx = tmp_8 + Math.cos(x_1) * 40;
  var tmp_9 = pl.y_1;
  // Inline function 'kotlin.math.sin' call
  var x_2 = pl.ang_1;
  var hy = tmp_9 + Math.sin(x_2) * 40;
  var hz = pl.z_1 + 58;
  switch (w.kind_1.ordinal_1) {
    case 0:
      strike($this, pl, t._v, dmg, head, w);
      var extra = w.aoe_1 > 0 ? w.aoe_1 : 62.0;
      // Inline function 'kotlin.collections.filter' call

      var tmp0_3 = near($this, t._v.x_1, t._v.y_1, t._v.z_1, extra);
      // Inline function 'kotlin.collections.filterTo' call

      var destination_0 = ArrayList_init_$Create$();
      var _iterator__ex2g4s_1 = tmp0_3.iterator_jk1svi_k$();
      while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
        var element_1 = _iterator__ex2g4s_1.next_20eer_k$();
        if (!(element_1 === t._v)) {
          destination_0.add_utx5q5_k$(element_1);
        }
      }

      // Inline function 'kotlin.collections.forEach' call

      var _iterator__ex2g4s_2 = take(destination_0, w.aoe_1 > 0 ? 12 : 2).iterator_jk1svi_k$();
      while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
        var element_2 = _iterator__ex2g4s_2.next_20eer_k$();
        strike($this, pl, element_2, dmg * (w.aoe_1 > 0 ? 0.7 : 0.45), false, w);
      }

      break;
    case 1:
      // Inline function 'kotlin.collections.forEach' call

      var _iterator__ex2g4s_3 = near($this, pl.x_1, pl.y_1, pl.z_1, w.aoe_1).iterator_jk1svi_k$();
      while (_iterator__ex2g4s_3.hasNext_bitz1p_k$()) {
        var element_3 = _iterator__ex2g4s_3.next_20eer_k$();
        strike($this, pl, element_3, dmg, head && element_3 === t._v, w);
      }

      break;
    case 5:
      // Inline function 'kotlin.collections.filter' call

      var tmp0_4 = $this.enemies_1;
      // Inline function 'kotlin.collections.filterTo' call

      var destination_1 = ArrayList_init_$Create$();
      var _iterator__ex2g4s_4 = tmp0_4.iterator_jk1svi_k$();
      while (_iterator__ex2g4s_4.hasNext_bitz1p_k$()) {
        var element_4 = _iterator__ex2g4s_4.next_20eer_k$();
        if (!element_4.get_dead_woknfx_k$() && inRange($this, pl, element_4, w) && facing($this, pl, element_4, 0.62)) {
          destination_1.add_utx5q5_k$(element_4);
        }
      }

      // Inline function 'kotlin.collections.forEach' call

      var _iterator__ex2g4s_5 = take(destination_1, 8).iterator_jk1svi_k$();
      while (_iterator__ex2g4s_5.hasNext_bitz1p_k$()) {
        var element_5 = _iterator__ex2g4s_5.next_20eer_k$();
        strike($this, pl, element_5, dmg * (1.15 - 0.5 * dist($this, element_5.x_1, element_5.y_1, pl.x_1, pl.y_1) / w.range_1), head && element_5 === t._v, w);
      }

      break;
    case 4:
      // Inline function 'kotlin.collections.filter' call

      var tmp0_5 = $this.enemies_1;
      // Inline function 'kotlin.collections.filterTo' call

      var destination_2 = ArrayList_init_$Create$();
      var _iterator__ex2g4s_6 = tmp0_5.iterator_jk1svi_k$();
      while (_iterator__ex2g4s_6.hasNext_bitz1p_k$()) {
        var element_6 = _iterator__ex2g4s_6.next_20eer_k$();
        if (!element_6.get_dead_woknfx_k$() && inRange($this, pl, element_6, w) && offLine($this, pl, element_6) < 46 + element_6.get_width_j0q4yl_k$() * 0.4) {
          destination_2.add_utx5q5_k$(element_6);
        }
      }

      // Inline function 'kotlin.collections.forEach' call

      var _iterator__ex2g4s_7 = destination_2.iterator_jk1svi_k$();
      while (_iterator__ex2g4s_7.hasNext_bitz1p_k$()) {
        var element_7 = _iterator__ex2g4s_7.next_20eer_k$();
        strike($this, pl, element_7, dmg, head && element_7 === t._v, w);
      }

      break;
    case 2:
    case 6:
      // Inline function 'kotlin.math.max' call

      var b_0 = dist($this, t._v.x_1, t._v.y_1, hx, hy);
      var d = Math.max(1.0, b_0);
      var v_0 = w.kind_1.equals(WeaponKind_SHOT_getInstance()) ? 1150.0 : 820.0;
      var tmp0_6 = $this.shots_1;
      // Inline function 'kotlin.collections.plusAssign' call

      var element_8 = new Shot(next($this), w.kind_1.equals(WeaponKind_SHOT_getInstance()) ? 'shot' : 'boom', pl.get_id_kntnx8_k$(), w.id_1, hx, hy, hz, (t._v.x_1 - hx) / d * v_0, (t._v.y_1 - hy) / d * v_0, (aimZ - hz) / d * v_0, w.kind_1.equals(WeaponKind_SHOT_getInstance()) ? 0.7 : w.range_1 / v_0 + 0.08, dmg, 0.0, w.effect_1, head, t._v.id_1);
      tmp0_6.add_utx5q5_k$(element_8);
      break;
    case 3:
      var time = 0.62;
      var g = 1900.0;
      var tmp0_7 = $this.shots_1;
      // Inline function 'kotlin.collections.plusAssign' call

      var element_9 = new Shot(next($this), 'lob', pl.get_id_kntnx8_k$(), w.id_1, hx, hy, hz, (t._v.x_1 - hx) / time, (t._v.y_1 - hy) / time, (t._v.z_1 + 20 - hz) / time + g * time / 2, time, dmg, w.aoe_1, w.effect_1, head, t._v.id_1);
      tmp0_7.add_utx5q5_k$(element_9);
      break;
    default:
      noWhenBranchMatchedException();
      break;
  }
}
function near($this, x, y, z, rad) {
  // Inline function 'kotlin.collections.filter' call
  var tmp0 = $this.enemies_1;
  // Inline function 'kotlin.collections.filterTo' call
  var destination = ArrayList_init_$Create$();
  var _iterator__ex2g4s = tmp0.iterator_jk1svi_k$();
  while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
    var element = _iterator__ex2g4s.next_20eer_k$();
    var tmp;
    if (!element.get_dead_woknfx_k$() && dist($this, element.x_1, element.y_1, x, y) < rad + element.get_width_j0q4yl_k$() * 0.4) {
      // Inline function 'kotlin.math.abs' call
      var x_0 = element.z_1 - z;
      tmp = Math.abs(x_0) < 130;
    } else {
      tmp = false;
    }
    if (tmp) {
      destination.add_utx5q5_k$(element);
    }
  }
  return destination;
}
function strike($this, pl, e, base, head, w) {
  if (e.get_dead_woknfx_k$())
    return Unit_instance;
  var crit = $this.r_1.nextDouble_s2xvfg_k$() < pl.p_1.crit_1tmu2_k$();
  var d = {_v: base * (0.92 + $this.r_1.nextDouble_s2xvfg_k$() * 0.16)};
  var block = {_v: false};
  if (e.armor_1 > 0) {
    if (head) {
      e.armor_1 = e.armor_1 - 1 | 0;
      if (e.armor_1 === 0) {
        var tmp = e.x_1;
        var tmp_0 = e.y_1;
        ev($this, tmp, tmp_0, VOID, World$strike$lambda(e));
      }
    } else {
      d._v = d._v * 0.42;
      block._v = true;
    }
  }
  if (head) {
    d._v = d._v * 2.0;
  }
  if (crit) {
    d._v = d._v * 2.0;
  }
  e.hp_1 = e.hp_1 - d._v;
  e.hurt_1 = 0.16;
  e.lastHit_1 = pl.get_id_kntnx8_k$();
  var tmp_1 = e;
  var tmp1_elvis_lhs = w == null ? null : w.id_1;
  tmp_1.lastWeapon_1 = tmp1_elvis_lhs == null ? '' : tmp1_elvis_lhs;
  pl.calm_1 = 0.0;
  var big = e.k_1.brain_1.equals(Brain_BOSS_getInstance()) || e.k_1.brain_1.equals(Brain_TANK_getInstance()) || e.mod_1 === 3;
  var tmp0 = e.y_1 - pl.y_1;
  // Inline function 'kotlin.math.atan2' call
  var x = e.x_1 - pl.x_1;
  var a = Math.atan2(tmp0, x);
  var tmp_2;
  if (big) {
    tmp_2 = 40.0;
  } else {
    if ((w == null ? null : w.id_1) === 'bumbo') {
      tmp_2 = 520.0;
    } else {
      tmp_2 = 190.0;
    }
  }
  var push = tmp_2;
  var tmp_3 = e;
  // Inline function 'kotlin.math.cos' call
  tmp_3.kx_1 = Math.cos(a) * push;
  var tmp_4 = e;
  // Inline function 'kotlin.math.sin' call
  tmp_4.ky_1 = Math.sin(a) * push;
  if (!big && e.state_1 === 1 && $this.r_1.nextInt_kn2qxo_k$(3) === 0) {
    e.state_1 = 0;
    e.cd_1 = 0.5;
  }
  var tmp4_subject = w == null ? null : w.effect_1;
  switch (tmp4_subject == null ? -1 : tmp4_subject.ordinal_1) {
    case 1:
      e.burn_1 = 2.4;
      e.burnDmg_1 = base * 0.22;
      break;
    case 2:
      stun($this, e, big ? 0.4 : 1.3);
      break;
    case 4:
      stun($this, e, big ? 0.25 : 0.6);
      break;
    case 3:
      var tmp0_0 = near($this, e.x_1, e.y_1, e.z_1, 170.0);
      var tmp$ret$3;
      $l$block: {
        // Inline function 'kotlin.collections.firstOrNull' call
        var _iterator__ex2g4s = tmp0_0.iterator_jk1svi_k$();
        while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
          var element = _iterator__ex2g4s.next_20eer_k$();
          if (!(element === e)) {
            tmp$ret$3 = element;
            break $l$block;
          }
        }
        tmp$ret$3 = null;
      }

      var tmp5_safe_receiver = tmp$ret$3;
      if (tmp5_safe_receiver == null)
        null;
      else {
        // Inline function 'kotlin.let' call
        tmp5_safe_receiver.hp_1 = tmp5_safe_receiver.hp_1 - d._v * 0.4;
        tmp5_safe_receiver.hurt_1 = 0.16;
        tmp5_safe_receiver.lastHit_1 = pl.get_id_kntnx8_k$();
        tmp5_safe_receiver.lastWeapon_1 = w.id_1;
        var tmp_5 = e.x_1;
        var tmp_6 = e.y_1;
        ev($this, tmp_5, tmp_6, VOID, World$strike$lambda_0(e, tmp5_safe_receiver));
        if (tmp5_safe_receiver.get_dead_woknfx_k$()) {
          kill($this, pl, tmp5_safe_receiver);
        }
      }

      break;
    default:
      break;
  }
  if (head) {
    pl.p_1.add_hmlg0p_k$('stat:cabeca', new Long(1, 0));
    fire($this, pl, 'head', '', 1);
  }
  var tmp_7 = e.x_1;
  var tmp_8 = e.y_1;
  ev($this, tmp_7, tmp_8, VOID, World$strike$lambda_1(e, d, head, crit, block));
  if (e.get_dead_woknfx_k$()) {
    kill($this, pl, e);
  }
}
function stun($this, e, t) {
  if (e.resist_1 <= 0) {
    var tmp = e;
    // Inline function 'kotlin.math.max' call
    var a = e.frozen_1;
    tmp.frozen_1 = Math.max(a, t);
    e.resist_1 = t + 1.6;
  }
}
function kill($this, pl, e) {
  e.hp_1 = 0.0;
  var tmp = e.x_1;
  var tmp_0 = e.y_1;
  ev($this, tmp, tmp_0, VOID, World$kill$lambda(e, pl));
  pl.combo_1 = pl.combo_1 + 1 | 0;
  pl.comboT_1 = 4.5;
  pl.p_1.max_1nc7us_k$('max:combo', fromInt(pl.combo_1));
  fire($this, pl, 'combo', '', pl.combo_1);
  if ((pl.combo_1 % 10 | 0) === 0) {
    pl.p_1.earn_ddvfjg_k$(coerceAtMost(fromInt(pl.combo_1 / 10 | 0), new Long(20, 0)), 'combo');
    toast($this, pl.get_id_kntnx8_k$(), 'combo', 'Combo ' + pl.combo_1 + '!');
  }
  var boss = e.k_1.brain_1.equals(Brain_BOSS_getInstance());
  if (e.k_1.brain_1.equals(Brain_SPLITTER_getInstance())) {
    // Inline function 'kotlin.repeat' call
    var inductionVariable = 0;
    if (inductionVariable < 2)
      do {
        var index = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        $this.spawn$default_n5ne1x_k$('gelatininha', e.lvl_1, e.x_1 + imul_0(imul_0(index, 2) - 1 | 0, 34), e.y_1, e.level_1);
      }
       while (inductionVariable < 2);
  }
  if (!(e.lastWeapon_1 === '')) {
    pl.p_1.add_hmlg0p_k$('kill:' + e.lastWeapon_1, new Long(1, 0));
    fire($this, pl, 'weaponkill', e.lastWeapon_1, 1);
  }
  var special = e.mod_1 === 0 ? 1.0 : 1.7;
  var _iterator__ex2g4s = $this.players_1.get_values_ksazhn_k$().iterator_jk1svi_k$();
  $l$loop: while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
    var o = _iterator__ex2g4s.next_20eer_k$();
    if (!o.get_alive_iooomc_k$() || dist($this, o.x_1, o.y_1, e.x_1, e.y_1) > (boss ? 2600.0 : 1100.0))
      continue $l$loop;
    o.p_1.add_hmlg0p_k$(e.k_1.zombie_1 ? 'stat:zumbis' : 'stat:monstros', new Long(1, 0));
    if (isNight($this.now_1)) {
      o.p_1.add_hmlg0p_k$('stat:noite', new Long(1, 0));
    }
    if (boss) {
      o.p_1.add_hmlg0p_k$('stat:chefes', new Long(1, 0));
      fire($this, o, 'boss', e.k_1.id_1, 1);
    }
    fire($this, o, 'kill', '', 1);
    fire($this, o, e.k_1.zombie_1 ? 'zombie' : 'monster', '', 1);
    fire($this, o, 'enemy', e.k_1.id_1, 1);
    var up = o.p_1.gainXp_4jqh79_k$(coerceAtLeast_0(numberToLong(e.k_1.xp_1 * (1 + 0.09 * (e.lvl_1 - 1 | 0)) * special * (o === pl ? 1.0 : 0.7)), new Long(1, 0)));
    if (up > 0) {
      levelUp($this, o);
    }
  }
  if (!(e.hordeId_1 === 0)) {
    var tmp0_safe_receiver = $this.horde_1;
    var tmp_1;
    if (tmp0_safe_receiver == null) {
      tmp_1 = null;
    } else {
      // Inline function 'kotlin.takeIf' call
      var tmp_2;
      if (tmp0_safe_receiver.id_1 === e.hordeId_1) {
        tmp_2 = tmp0_safe_receiver;
      } else {
        tmp_2 = null;
      }
      tmp_1 = tmp_2;
    }
    var tmp1_safe_receiver = tmp_1;
    if (tmp1_safe_receiver == null)
      null;
    else {
      // Inline function 'kotlin.let' call
      tmp1_safe_receiver.left_1 = tmp1_safe_receiver.left_1 - 1 | 0;
    }
  }
  // Inline function 'kotlin.Long.times' call
  var this_0 = pl.p_1.get_6bo4tg_k$('upg:sorte');
  var luck = toNumber(this_0) * 0.004 + (isNight($this.now_1) ? 0.05 : 0.0);
  var fl = $this.map_1.heightOf_dgjj5y_k$(e.level_1);
  var coins = coerceAtLeast(numberToInt(e.k_1.coins_1 * (1 + 0.06 * (e.lvl_1 - 1 | 0)) * special), 1);
  if (boss || $this.r_1.nextDouble_s2xvfg_k$() < 0.62 + luck) {
    dropCoins($this, e.x_1, e.y_1, fl, coins);
  }
  if (boss) {
    // Inline function 'kotlin.repeat' call
    var inductionVariable_0 = 0;
    if (inductionVariable_0 < 6)
      do {
        var index_0 = inductionVariable_0;
        inductionVariable_0 = inductionVariable_0 + 1 | 0;
        drop($this, index_0 < 4 ? 'part:' + Catalog_getInstance().partIds_1.get_c1px32_k$($this.r_1.nextInt_kn2qxo_k$(13)) : 'part:retalho', e.x_1, e.y_1, fl);
      }
       while (inductionVariable_0 < 6);
  } else {
    if ($this.r_1.nextDouble_s2xvfg_k$() < 0.16 * special + luck) {
      drop($this, 'part:' + Catalog_getInstance().partIds_1.get_c1px32_k$($this.r_1.nextInt_kn2qxo_k$(13)), e.x_1, e.y_1, fl);
    }
    if ($this.r_1.nextDouble_s2xvfg_k$() < 0.09) {
      drop($this, 'part:retalho', e.x_1, e.y_1, fl);
    }
    if ($this.r_1.nextDouble_s2xvfg_k$() < 0.06) {
      drop($this, 'food', e.x_1, e.y_1, fl);
    }
  }
}
function levelUp($this, o) {
  o.hp_1 = o.p_1.maxHp_1pq170_k$();
  var tmp = o.x_1;
  var tmp_0 = o.y_1;
  ev($this, tmp, tmp_0, VOID, World$levelUp$lambda(o));
  var tmp0 = $this.outbox_1;
  // Inline function 'kotlin.collections.plusAssign' call
  var element = new Triple('level_up', o.get_id_kntnx8_k$(), '' + o.p_1.get_level_ium7h7_k$());
  tmp0.add_utx5q5_k$(element);
}
function dropCoins($this, x, y, floor, total) {
  var left = total;
  var n = 0;
  while (left > 0 && n < 14) {
    var v = left >= 10 ? 10 : left >= 5 ? 5 : 1;
    drop($this, 'coin:' + v, x, y, floor);
    left = left - v | 0;
    n = n + 1 | 0;
  }
}
function drop($this, kind, x, y, floor) {
  if ($this.pickups_1.get_size_woubt6_k$() < 160) {
    var tmp0 = $this.pickups_1;
    // Inline function 'kotlin.collections.plusAssign' call
    var element = new Pickup(next($this), kind, x, y, floor + 40, floor, $this.r_1.nextInt_ak696k_k$(-150, 150), $this.r_1.nextInt_ak696k_k$(-110, 130), $this.r_1.nextInt_ak696k_k$(260, 480), 45.0);
    tmp0.add_utx5q5_k$(element);
  }
}
function friends($this, pl) {
  var tmp0 = $this.players_1.get_values_ksazhn_k$();
  var tmp$ret$0;
  $l$block_0: {
    // Inline function 'kotlin.collections.any' call
    var tmp;
    if (isInterface(tmp0, Collection)) {
      tmp = tmp0.isEmpty_y1axqb_k$();
    } else {
      tmp = false;
    }
    if (tmp) {
      tmp$ret$0 = false;
      break $l$block_0;
    }
    var _iterator__ex2g4s = tmp0.iterator_jk1svi_k$();
    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
      var element = _iterator__ex2g4s.next_20eer_k$();
      if (!(element === pl) && dist($this, element.x_1, element.y_1, pl.x_1, pl.y_1) < 6000) {
        tmp$ret$0 = true;
        break $l$block_0;
      }
    }
    tmp$ret$0 = false;
  }
  return tmp$ret$0;
}
function story($this, pl, kind, target, n) {
  var m = Missions_getInstance().story_vzz98h_k$(pl.p_1);
  var tmp0_elvis_lhs = getOrNull(m.goals_1, convertToInt(pl.p_1.get_6bo4tg_k$('story:g')));
  var tmp;
  if (tmp0_elvis_lhs == null) {
    return Unit_instance;
  } else {
    tmp = tmp0_elvis_lhs;
  }
  var g = tmp;
  if (g.kind_1 === kind && g.target_1 === target) {
    fire($this, pl, kind, target, n);
  }
}
function fire($this, pl, kind, target, n) {
  var before = pl.p_1.get_level_ium7h7_k$();
  var _iterator__ex2g4s = Missions_getInstance().event_w4l4nj_k$(pl.p_1, kind, target, n, friends($this, pl)).iterator_jk1svi_k$();
  while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
    var d = _iterator__ex2g4s.next_20eer_k$();
    var tmp = pl.get_id_kntnx8_k$();
    ev($this, 0.0, 0.0, tmp, World$fire$lambda(d));
    var tmp0 = $this.outbox_1;
    // Inline function 'kotlin.collections.plusAssign' call
    var element = new Triple('mission_done', pl.get_id_kntnx8_k$(), d.mission_1.key_1);
    tmp0.add_utx5q5_k$(element);
  }
  if (pl.p_1.get_level_ium7h7_k$() > before) {
    levelUp($this, pl);
  }
}
function chests($this, pl, dt) {
  if (pl.climbing_1 || pl.falling_1) {
    pl.chest_1 = -1;
    return Unit_instance;
  }
  var c = {_v: -1};
  var _iterator__ex2g4s = $this.map_1.chests_1.iterator_jk1svi_k$();
  $l$loop: while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
    var ch = _iterator__ex2g4s.next_20eer_k$();
    var tmp;
    var tmp_0;
    var tmp_1;
    var tmp_2;
    if (ch.level_1 === pl.level_1) {
      // Inline function 'kotlin.math.abs' call
      var x = ch.x_1 - pl.x_1;
      tmp_2 = Math.abs(x) < 76;
    } else {
      tmp_2 = false;
    }
    if (tmp_2) {
      // Inline function 'kotlin.math.abs' call
      var x_0 = ch.y_1 - pl.y_1;
      tmp_1 = Math.abs(x_0) < 76;
    } else {
      tmp_1 = false;
    }
    if (tmp_1) {
      tmp_0 = dist($this, ch.x_1, ch.y_1, pl.x_1, pl.y_1) < 76;
    } else {
      tmp_0 = false;
    }
    if (tmp_0) {
      tmp = $this.chestReady_1[ch.id_1] <= $this.clock_1;
    } else {
      tmp = false;
    }
    if (tmp) {
      c._v = ch.id_1;
      break $l$loop;
    }
  }
  if (c._v < 0) {
    pl.chest_1 = -1;
    pl.chestT_1 = 0.0;
    return Unit_instance;
  }
  if (!(pl.chest_1 === c._v)) {
    pl.chest_1 = c._v;
    pl.chestT_1 = 0.0;
  }
  pl.chestT_1 = pl.chestT_1 + dt * (pl.moving_1 ? 0.45 : 1.0);
  if (pl.chestT_1 < 0.55)
    return Unit_instance;
  var ch_0 = $this.map_1.chests_1.get_c1px32_k$(c._v);
  $this.chestReady_1[c._v] = $this.clock_1 + 240;
  pl.p_1.add_hmlg0p_k$('stat:baus', new Long(1, 0));
  fire($this, pl, 'chest', '', 1);
  var good = ch_0.kind_1 === 'bau';
  var lvl = pl.p_1.get_level_ium7h7_k$() + $this.map_1.districts_1.get_c1px32_k$($this.map_1.districtAt_cjcich_k$(ch_0.x_1, ch_0.y_1)).delta_1 | 0;
  dropCoins($this, ch_0.x_1, ch_0.y_1 + 10, ch_0.z_1, (good ? 8 : 2) + $this.r_1.nextInt_ak696k_k$(0, 3 + (lvl / 3 | 0) | 0) | 0);
  // Inline function 'kotlin.repeat' call
  var times = good ? 3 : 1 + $this.r_1.nextInt_ak696k_k$(0, 2) | 0;
  var inductionVariable = 0;
  if (inductionVariable < times)
    do {
      var index = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      drop($this, 'part:' + Catalog_getInstance().partIds_1.get_c1px32_k$($this.r_1.nextInt_kn2qxo_k$(13)), ch_0.x_1, ch_0.y_1 + 10, ch_0.z_1);
    }
     while (inductionVariable < times);
  if (good || $this.r_1.nextInt_kn2qxo_k$(3) === 0) {
    drop($this, 'part:retalho', ch_0.x_1, ch_0.y_1 + 10, ch_0.z_1);
  }
  if (ch_0.kind_1 === 'geladeira') {
    drop($this, 'food', ch_0.x_1, ch_0.y_1 + 10, ch_0.z_1);
  }
  ev($this, ch_0.x_1, ch_0.y_1, VOID, World$chests$lambda(c, ch_0));
}
function usePower($this, pl, slot) {
  var tmp0_elvis_lhs = pl.p_1.power_z3yzil_k$(slot);
  var tmp;
  if (tmp0_elvis_lhs == null) {
    return Unit_instance;
  } else {
    tmp = tmp0_elvis_lhs;
  }
  var pw = tmp;
  if (pl.powerCd_1[slot] > 0)
    return Unit_instance;
  pl.powerCd_1[slot] = pw.cooldown_1;
  pl.p_1.add_hmlg0p_k$('stat:poderes', new Long(1, 0));
  var m = pl.p_1.powerMul_e75im7_k$();
  if (pw.id_1 === 'queijo' || pw.id_1 === 'pimenta' || pw.id_1 === 'ima') {
    // Inline function 'kotlin.collections.filter' call
    var tmp0 = $this.enemies_1;
    // Inline function 'kotlin.collections.filterTo' call
    var destination = ArrayList_init_$Create$();
    var _iterator__ex2g4s = tmp0.iterator_jk1svi_k$();
    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
      var element = _iterator__ex2g4s.next_20eer_k$();
      if (!element.get_dead_woknfx_k$() && dist($this, element.x_1, element.y_1, pl.x_1, pl.y_1) < 700) {
        destination.add_utx5q5_k$(element);
      }
    }
    var tmp$ret$3;
    $l$block_0: {
      // Inline function 'kotlin.collections.minByOrNull' call
      var iterator = destination.iterator_jk1svi_k$();
      if (!iterator.hasNext_bitz1p_k$()) {
        tmp$ret$3 = null;
        break $l$block_0;
      }
      var minElem = iterator.next_20eer_k$();
      if (!iterator.hasNext_bitz1p_k$()) {
        tmp$ret$3 = minElem;
        break $l$block_0;
      }
      var it = minElem;
      var minValue = dist($this, it.x_1, it.y_1, pl.x_1, pl.y_1);
      do {
        var e = iterator.next_20eer_k$();
        var v = dist($this, e.x_1, e.y_1, pl.x_1, pl.y_1);
        if (compareTo(minValue, v) > 0) {
          minElem = e;
          minValue = v;
        }
      }
       while (iterator.hasNext_bitz1p_k$());
      tmp$ret$3 = minElem;
    }
    var tmp1_safe_receiver = tmp$ret$3;
    if (tmp1_safe_receiver == null)
      null;
    else {
      // Inline function 'kotlin.let' call
      var tmp_0 = pl;
      var tmp0_0 = tmp1_safe_receiver.y_1 - pl.y_1;
      // Inline function 'kotlin.math.atan2' call
      var x = tmp1_safe_receiver.x_1 - pl.x_1;
      tmp_0.ang_1 = Math.atan2(tmp0_0, x);
    }
  }
  // Inline function 'kotlin.math.cos' call
  var x_0 = pl.ang_1;
  var cx = Math.cos(x_0);
  // Inline function 'kotlin.math.sin' call
  var x_1 = pl.ang_1;
  var cy = Math.sin(x_1);
  var tmp_1 = pl.x_1;
  var tmp_2 = pl.y_1;
  ev($this, tmp_1, tmp_2, VOID, World$usePower$lambda(pl, pw));
  switch (pw.id_1) {
    case 'arroto':
      // Inline function 'kotlin.collections.forEach' call

      var _iterator__ex2g4s_0 = near($this, pl.x_1, pl.y_1, pl.z_1, 280.0).iterator_jk1svi_k$();
      while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
        var element_0 = _iterator__ex2g4s_0.next_20eer_k$();
        strike($this, pl, element_0, 34 * m, false, null);
        var tmp0_1 = element_0.y_1 - pl.y_1;
        // Inline function 'kotlin.math.atan2' call
        var x_2 = element_0.x_1 - pl.x_1;
        var a = Math.atan2(tmp0_1, x_2);
        var tmp_3 = element_0;
        // Inline function 'kotlin.math.cos' call
        tmp_3.kx_1 = Math.cos(a) * 620;
        var tmp_4 = element_0;
        // Inline function 'kotlin.math.sin' call
        tmp_4.ky_1 = Math.sin(a) * 620;
        var tmp_5 = element_0;
        // Inline function 'kotlin.math.max' call
        var a_0 = element_0.frozen_1;
        tmp_5.frozen_1 = Math.max(a_0, 0.5);
      }

      break;
    case 'turbo':
      pl.turbo_1 = 6.0;
      break;
    case 'bolha':
      pl.bubble_1 = 4.0;
      break;
    case 'caldinho':
      // Inline function 'kotlin.collections.filter' call

      var tmp0_2 = $this.players_1.get_values_ksazhn_k$();
      // Inline function 'kotlin.collections.filterTo' call

      var destination_0 = ArrayList_init_$Create$();
      var _iterator__ex2g4s_1 = tmp0_2.iterator_jk1svi_k$();
      while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
        var element_1 = _iterator__ex2g4s_1.next_20eer_k$();
        if (dist($this, element_1.x_1, element_1.y_1, pl.x_1, pl.y_1) < 460) {
          destination_0.add_utx5q5_k$(element_1);
        }
      }

      // Inline function 'kotlin.collections.forEach' call

      var _iterator__ex2g4s_2 = destination_0.iterator_jk1svi_k$();
      while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
        var element_2 = _iterator__ex2g4s_2.next_20eer_k$();
        if (element_2.get_alive_iooomc_k$()) {
          var tmp_6 = element_2;
          var tmp0_3 = element_2.p_1.maxHp_1pq170_k$();
          // Inline function 'kotlin.math.min' call
          var b = element_2.hp_1 + element_2.p_1.maxHp_1pq170_k$() * (0.45 + 0.01 * toNumber(pl.p_1.get_6bo4tg_k$('upg:poder')));
          tmp_6.hp_1 = Math.min(tmp0_3, b);
        } else {
          element_2.downT_1 = -1.0;
          element_2.hp_1 = element_2.p_1.maxHp_1pq170_k$() * 0.5;
          pl.p_1.add_hmlg0p_k$('stat:levantadas', new Long(1, 0));
          var tmp_7 = element_2.x_1;
          var tmp_8 = element_2.y_1;
          ev($this, tmp_7, tmp_8, VOID, World$usePower$lambda_0(element_2, pl));
        }
      }

      break;
    case 'pimenta':
      var tmp0_4 = $this.zones_1;
      // Inline function 'kotlin.collections.plusAssign' call

      var element_3 = new Zone(pl.get_id_kntnx8_k$(), pl.x_1 + cx * 180, pl.y_1 + cy * 180, pl.z_1, 250.0, 4.0, 30 * m);
      tmp0_4.add_utx5q5_k$(element_3);
      break;
    case 'ima':
      // Inline function 'kotlin.collections.forEach' call

      var _iterator__ex2g4s_3 = near($this, pl.x_1, pl.y_1, pl.z_1, 560.0).iterator_jk1svi_k$();
      while (_iterator__ex2g4s_3.hasNext_bitz1p_k$()) {
        var element_4 = _iterator__ex2g4s_3.next_20eer_k$();
        if (!element_4.k_1.brain_1.equals(Brain_BOSS_getInstance())) {
          var q = $this.map_1.free_f09nf8_k$(pl.x_1 + cx * 95 + $this.r_1.nextInt_ak696k_k$(-40, 40), pl.y_1 + cy * 95 + $this.r_1.nextInt_ak696k_k$(-40, 40));
          if (element_4.level_1 === 0 && pl.level_1 === 0) {
            element_4.x_1 = q[0];
            element_4.y_1 = q[1];
          }
        }
        element_4.frozen_1 = 2.0;
        strike($this, pl, element_4, 16 * m, false, null);
      }

      break;
    case 'gelatina':
      var q_0 = pl.level_1 === 0 ? $this.map_1.free_f09nf8_k$(pl.x_1 + cx * 90, pl.y_1 + cy * 90) : $this.map_1.clampRoof_5givqv_k$(pl.level_1, pl.x_1 + cx * 90, pl.y_1 + cy * 90);
      var tmp0_5 = $this.decoys_1;
      // Inline function 'kotlin.collections.plusAssign' call

      var element_5 = new Decoy(pl.get_id_kntnx8_k$(), q_0[0], q_0[1], pl.z_1, 7.0);
      tmp0_5.add_utx5q5_k$(element_5);
      break;
    case 'queijo':
      // Inline function 'kotlin.collections.filter' call

      var tmp0_6 = $this.enemies_1;
      // Inline function 'kotlin.collections.filterTo' call

      var destination_1 = ArrayList_init_$Create$();
      var _iterator__ex2g4s_4 = tmp0_6.iterator_jk1svi_k$();
      while (_iterator__ex2g4s_4.hasNext_bitz1p_k$()) {
        var element_6 = _iterator__ex2g4s_4.next_20eer_k$();
        if (!element_6.get_dead_woknfx_k$() && dist($this, element_6.x_1, element_6.y_1, pl.x_1, pl.y_1) < 1100 && offLine($this, pl, element_6) < 90 + element_6.get_width_j0q4yl_k$() * 0.4) {
          destination_1.add_utx5q5_k$(element_6);
        }
      }

      // Inline function 'kotlin.collections.forEach' call

      var _iterator__ex2g4s_5 = destination_1.iterator_jk1svi_k$();
      while (_iterator__ex2g4s_5.hasNext_bitz1p_k$()) {
        var element_7 = _iterator__ex2g4s_5.next_20eer_k$();
        strike($this, pl, element_7, 150 * m, false, null);
      }

      break;
  }
}
function mod_0($this, lvl, kind) {
  var k = getValue(Catalog_getInstance().enemyById_1, kind);
  if (k.brain_1.equals(Brain_BOSS_getInstance()) || k.brain_1.equals(Brain_BOMBER_getInstance()) || $this.r_1.nextDouble_s2xvfg_k$() > Balance_instance.special_m4f8u7_k$(lvl))
    return 0;
  return lvl >= 12 && $this.r_1.nextInt_kn2qxo_k$(100) < 22 ? 3 : k.zombie_1 && $this.r_1.nextInt_kn2qxo_k$(100) < 55 ? 1 : 2;
}
function slide($this, e, dx, dy) {
  if (e.level_1 > 0) {
    var c = $this.map_1.clampRoof_5givqv_k$(e.level_1, e.x_1 + dx, e.y_1 + dy);
    e.x_1 = c[0];
    e.y_1 = c[1];
    return true;
  }
  if (e.k_1.brain_1.equals(Brain_FLYER_getInstance())) {
    e.x_1 = coerceIn(e.x_1 + dx, 40.0, $this.map_1.width_1 - 40);
    e.y_1 = coerceIn(e.y_1 + dy, 40.0, $this.map_1.height_1 - 40);
    return true;
  }
  if (!$this.map_1.isBlocked_2ybxk2_k$(e.x_1 + dx, e.y_1 + dy)) {
    e.x_1 = e.x_1 + dx;
    e.y_1 = e.y_1 + dy;
    return true;
  }
  var tmp;
  // Inline function 'kotlin.math.abs' call
  if (Math.abs(dx) > 0.05) {
    tmp = !$this.map_1.isBlocked_2ybxk2_k$(e.x_1 + dx, e.y_1);
  } else {
    tmp = false;
  }
  if (tmp) {
    e.x_1 = e.x_1 + dx;
    return false;
  }
  var tmp_0;
  // Inline function 'kotlin.math.abs' call
  if (Math.abs(dy) > 0.05) {
    tmp_0 = !$this.map_1.isBlocked_2ybxk2_k$(e.x_1, e.y_1 + dy);
  } else {
    tmp_0 = false;
  }
  if (tmp_0) {
    e.y_1 = e.y_1 + dy;
    return false;
  }
  return false;
}
function stepEnemy($this, e, dt) {
  if (e.get_dead_woknfx_k$())
    return Unit_instance;
  e.hurt_1 = e.hurt_1 - dt;
  e.cd_1 = e.cd_1 - dt;
  e.pathT_1 = e.pathT_1 - dt;
  e.resist_1 = e.resist_1 - dt;
  e.walking_1 = false;
  if (e.burn_1 > 0) {
    var b = e.burn_1;
    e.burn_1 = e.burn_1 - dt;
    e.hp_1 = e.hp_1 - e.burnDmg_1 * dt;
    if (!(numberToInt(b * 2) === numberToInt(e.burn_1 * 2))) {
      var tmp = e.x_1;
      var tmp_0 = e.y_1;
      ev($this, tmp, tmp_0, VOID, World$stepEnemy$lambda(e));
    }
    if (e.get_dead_woknfx_k$()) {
      var o = $this.players_1.get_wei43m_k$(e.lastHit_1);
      if (!(o == null)) {
        kill($this, o, e);
      }
      return Unit_instance;
    }
  }
  // Inline function 'kotlin.math.abs' call
  var x = e.kx_1;
  var tmp_1 = Math.abs(x);
  // Inline function 'kotlin.math.abs' call
  var x_0 = e.ky_1;
  if (tmp_1 + Math.abs(x_0) > 5) {
    if (!e.climbing_1) {
      slide($this, e, e.kx_1 * dt, e.ky_1 * dt);
    }
    // Inline function 'kotlin.math.min' call
    var b_0 = 7 * dt;
    var q = 1 - Math.min(1.0, b_0);
    e.kx_1 = e.kx_1 * q;
    e.ky_1 = e.ky_1 * q;
  }
  if (e.frozen_1 > 0) {
    e.frozen_1 = e.frozen_1 - dt;
    if (!(e.state_1 === 2))
      return Unit_instance;
  }
  var tmp0 = $this.decoys_1;
  var tmp$ret$3;
  $l$block: {
    // Inline function 'kotlin.collections.firstOrNull' call
    var _iterator__ex2g4s = tmp0.iterator_jk1svi_k$();
    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
      var element = _iterator__ex2g4s.next_20eer_k$();
      var tmp_2;
      if (dist($this, element.x_1, element.y_1, e.x_1, e.y_1) < 620) {
        // Inline function 'kotlin.math.abs' call
        var x_1 = element.z_1 - e.z_1;
        tmp_2 = Math.abs(x_1) < 40;
      } else {
        tmp_2 = false;
      }
      if (tmp_2) {
        tmp$ret$3 = element;
        break $l$block;
      }
    }
    tmp$ret$3 = null;
  }
  var decoy = tmp$ret$3;
  var tmp_3;
  if (!(decoy == null)) {
    tmp_3 = null;
  } else {
    // Inline function 'kotlin.collections.filter' call
    var tmp0_0 = $this.players_1.get_values_ksazhn_k$();
    // Inline function 'kotlin.collections.filterTo' call
    var destination = ArrayList_init_$Create$();
    var _iterator__ex2g4s_0 = tmp0_0.iterator_jk1svi_k$();
    while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
      var element_0 = _iterator__ex2g4s_0.next_20eer_k$();
      if (element_0.get_alive_iooomc_k$() && dist($this, element_0.x_1, element_0.y_1, e.x_1, e.y_1) < 850) {
        destination.add_utx5q5_k$(element_0);
      }
    }
    var tmp$ret$9;
    $l$block_1: {
      // Inline function 'kotlin.collections.minByOrNull' call
      var iterator = destination.iterator_jk1svi_k$();
      if (!iterator.hasNext_bitz1p_k$()) {
        tmp$ret$9 = null;
        break $l$block_1;
      }
      var minElem = iterator.next_20eer_k$();
      if (!iterator.hasNext_bitz1p_k$()) {
        tmp$ret$9 = minElem;
        break $l$block_1;
      }
      var it = minElem;
      var tmp_4 = dist($this, it.x_1, it.y_1, e.x_1, e.y_1);
      // Inline function 'kotlin.math.abs' call
      var x_2 = it.z_1 - e.z_1;
      var minValue = tmp_4 + Math.abs(x_2);
      do {
        var e_0 = iterator.next_20eer_k$();
        var tmp_5 = dist($this, e_0.x_1, e_0.y_1, e.x_1, e.y_1);
        // Inline function 'kotlin.math.abs' call
        var x_3 = e_0.z_1 - e.z_1;
        var v = tmp_5 + Math.abs(x_3);
        if (compareTo(minValue, v) > 0) {
          minElem = e_0;
          minValue = v;
        }
      }
       while (iterator.hasNext_bitz1p_k$());
      tmp$ret$9 = minElem;
    }
    tmp_3 = tmp$ret$9;
  }
  var foe = tmp_3;
  var tmp1_elvis_lhs = decoy == null ? null : decoy.x_1;
  var tmp_6;
  if (tmp1_elvis_lhs == null) {
    tmp_6 = foe == null ? null : foe.x_1;
  } else {
    tmp_6 = tmp1_elvis_lhs;
  }
  var tx = tmp_6;
  var tmp4_elvis_lhs = decoy == null ? null : decoy.y_1;
  var tmp_7;
  if (tmp4_elvis_lhs == null) {
    tmp_7 = foe == null ? null : foe.y_1;
  } else {
    tmp_7 = tmp4_elvis_lhs;
  }
  var ty = tmp_7;
  var tmp7_elvis_lhs = decoy == null ? null : decoy.z_1;
  var tmp_8;
  if (tmp7_elvis_lhs == null) {
    tmp_8 = foe == null ? null : foe.z_1;
  } else {
    tmp_8 = tmp7_elvis_lhs;
  }
  var tz = tmp_8;
  if (tx == null || ty == null || tz == null)
    return wander($this, e, dt);
  var boss = e.k_1.brain_1.equals(Brain_BOSS_getInstance());
  var fly = e.k_1.brain_1.equals(Brain_FLYER_getInstance());
  var d = dist($this, tx, ty, e.x_1, e.y_1);
  var tmp0_1 = ty - e.y_1;
  // Inline function 'kotlin.math.atan2' call
  var x_4 = tx - e.x_1;
  var a = Math.atan2(tmp0_1, x_4);
  var tmp9_subject = e.state_1;
  if (tmp9_subject === 1) {
    e.t_1 = e.t_1 - dt;
    if (e.t_1 <= 0) {
      unleash($this, e, tx, ty, tz);
    }
    return Unit_instance;
  } else if (tmp9_subject === 2) {
    e.t_1 = e.t_1 - dt;
    var v_0 = boss ? 430 : 520;
    // Inline function 'kotlin.math.cos' call
    var x_5 = e.ang_1;
    var tmp_9 = Math.cos(x_5) * v_0 * dt;
    // Inline function 'kotlin.math.sin' call
    var x_6 = e.ang_1;
    var tmp$ret$16 = Math.sin(x_6);
    slide($this, e, tmp_9, tmp$ret$16 * v_0 * dt);
    e.walking_1 = true;
    var _iterator__ex2g4s_1 = $this.players_1.get_values_ksazhn_k$().iterator_jk1svi_k$();
    while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
      var pl = _iterator__ex2g4s_1.next_20eer_k$();
      var tmp_10;
      if (dist($this, pl.x_1, pl.y_1, e.x_1, e.y_1) < e.get_width_j0q4yl_k$() * 0.5 + 30) {
        // Inline function 'kotlin.math.abs' call
        var x_7 = pl.z_1 - e.z_1;
        tmp_10 = Math.abs(x_7) < 60;
      } else {
        tmp_10 = false;
      }
      if (tmp_10) {
        $this.damage_5rvkzh_k$(pl, e.dmg_1);
      }
    }
    if (e.t_1 <= 0) {
      e.state_1 = 0;
      e.cd_1 = 1.6;
      e.frozen_1 = 0.7;
    }
    return Unit_instance;
  }
  if (fly) {
    e.z_1 = e.z_1 + coerceIn(tz - e.z_1, -150 * dt, 150 * dt);
    e.ang_1 = a;
    if (d > e.k_1.range_1 * 0.7) {
      // Inline function 'kotlin.math.cos' call
      var tmp_11 = Math.cos(a) * e.speed_1 * dt;
      // Inline function 'kotlin.math.sin' call
      var tmp$ret$19 = Math.sin(a);
      slide($this, e, tmp_11, tmp$ret$19 * e.speed_1 * dt);
      e.walking_1 = true;
    }
    var tmp_12;
    var tmp_13;
    if (d < e.k_1.range_1 + 20) {
      // Inline function 'kotlin.math.abs' call
      var x_8 = e.z_1 - tz;
      tmp_13 = Math.abs(x_8) < 80;
    } else {
      tmp_13 = false;
    }
    if (tmp_13) {
      tmp_12 = e.cd_1 <= 0;
    } else {
      tmp_12 = false;
    }
    if (tmp_12) {
      wind($this, e, 0.5, tx, ty, 0);
    }
    return Unit_instance;
  }
  if (e.climbing_1) {
    followE($this, e, dt);
    return Unit_instance;
  }
  // Inline function 'kotlin.math.abs' call
  var x_9 = tz - e.z_1;
  var same = Math.abs(x_9) < 40;
  if (!same && !e.k_1.brain_1.equals(Brain_SHOOTER_getInstance()) && !boss) {
    if (!(foe == null) && e.pathT_1 <= 0 && !foe.climbing_1 && !foe.falling_1) {
      e.path_1 = d < 650 ? $this.map_1.path_zgswk3_k$(e.level_1, e.x_1, e.y_1, foe.level_1, foe.x_1, foe.y_1, 900) : emptyList();
      e.step_1 = 0;
      e.pathT_1 = 1.4 + $this.r_1.nextDouble_s2xvfg_k$();
    }
    if (e.path_1.isEmpty_y1axqb_k$())
      return wander($this, e, dt);
    followE($this, e, dt);
    return Unit_instance;
  }
  if (d <= e.k_1.range_1 + (boss ? 30 : 0) && (same || e.k_1.brain_1.equals(Brain_SHOOTER_getInstance()))) {
    e.ang_1 = a;
    e.path_1 = emptyList();
    if (e.cd_1 <= 0) {
      var tmp0_2 = e.k_1.brain_1.ordinal_1;
      wind($this, e, tmp0_2 === 2 ? 0.7 : tmp0_2 === 8 ? 0.85 : tmp0_2 === 5 ? 0.9 : tmp0_2 === 6 ? 0.7 : e.mod_1 === 2 ? 0.34 : 0.45, tx, ty, 0);
    }
    return Unit_instance;
  }
  if (same && (e.k_1.brain_1.equals(Brain_CHARGER_getInstance()) || boss) && d < 430 && d > 140 && e.cd_1 <= 0 && $this.r_1.nextDouble_s2xvfg_k$() < dt * 1.5) {
    e.ang_1 = a;
    wind($this, e, 0.6, tx, ty, 1);
    return Unit_instance;
  }
  if (boss && e.cd_1 <= 0 && (200.0 <= d ? d <= 900.0 : false) && $this.r_1.nextDouble_s2xvfg_k$() < dt * 0.9) {
    e.ang_1 = a;
    wind($this, e, 0.7, tx, ty, 2);
    return Unit_instance;
  }
  e.walking_1 = true;
  var tmp_14;
  // Inline function 'kotlin.collections.isNotEmpty' call
  if (!e.path_1.isEmpty_y1axqb_k$()) {
    tmp_14 = e.step_1 < e.path_1.get_size_woubt6_k$();
  } else {
    tmp_14 = false;
  }
  if (tmp_14) {
    followE($this, e, dt);
    if (e.pathT_1 <= 0 && $this.map_1.clear_c77o7h_k$(e.x_1, e.y_1, tx, ty))
      e.path_1 = emptyList();
    return Unit_instance;
  }
  var tmp_15 = e;
  // Inline function 'kotlin.math.sin' call
  var x_10 = $this.clock_1 * 1.3 + e.id_1;
  var tmp_16 = Math.sin(x_10) * 0.25;
  // Inline function 'kotlin.math.min' call
  var b_1 = d / 400;
  tmp_15.ang_1 = a + tmp_16 * Math.min(1.0, b_1);
  var tmp_17;
  // Inline function 'kotlin.math.cos' call
  var x_11 = e.ang_1;
  var tmp_18 = Math.cos(x_11) * e.speed_1 * dt;
  // Inline function 'kotlin.math.sin' call
  var x_12 = e.ang_1;
  var tmp$ret$26 = Math.sin(x_12);
  if (!slide($this, e, tmp_18, tmp$ret$26 * e.speed_1 * dt)) {
    tmp_17 = e.pathT_1 <= 0;
  } else {
    tmp_17 = false;
  }
  if (tmp_17) {
    e.path_1 = $this.map_1.path_zgswk3_k$(e.level_1, e.x_1, e.y_1, e.level_1, tx, ty, 700);
    e.step_1 = 0;
    e.pathT_1 = 1.2 + $this.r_1.nextDouble_s2xvfg_k$();
  }
}
function wind($this, e, t, tx, ty, plan) {
  e.state_1 = 1;
  e.t_1 = t;
  e.tx_1 = tx;
  e.ty_1 = ty;
  e.plan_1 = plan;
  var tmp = e.x_1;
  var tmp_0 = e.y_1;
  ev($this, tmp, tmp_0, VOID, World$wind$lambda(e));
}
function unleash($this, e, tx, ty, tz) {
  e.state_1 = 0;
  var tmp = e;
  var tmp0 = e.k_1.brain_1.ordinal_1;
  tmp.cd_1 = (tmp0 === 2 ? 1.7 : tmp0 === 8 ? 1.4 : tmp0 === 6 ? 1.9 : 1.1) * (e.mod_1 === 2 ? 0.7 : 1.0);
  if (e.plan_1 === 1) {
    e.state_1 = 2;
    e.t_1 = 0.62;
    return Unit_instance;
  }
  var lob = e.plan_1 === 2;
  if (e.k_1.brain_1.equals(Brain_BOMBER_getInstance())) {
    var _iterator__ex2g4s = $this.players_1.get_values_ksazhn_k$().iterator_jk1svi_k$();
    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
      var pl = _iterator__ex2g4s.next_20eer_k$();
      var tmp_0;
      if (dist($this, pl.x_1, pl.y_1, e.x_1, e.y_1) < 150) {
        // Inline function 'kotlin.math.abs' call
        var x = pl.z_1 - e.z_1;
        tmp_0 = Math.abs(x) < 90;
      } else {
        tmp_0 = false;
      }
      if (tmp_0) {
        $this.damage_5rvkzh_k$(pl, e.dmg_1);
      }
    }
    // Inline function 'kotlin.collections.forEach' call
    var _iterator__ex2g4s_0 = near($this, e.x_1, e.y_1, e.z_1, 130.0).iterator_jk1svi_k$();
    while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
      var element = _iterator__ex2g4s_0.next_20eer_k$();
      if (!(element === e)) {
        var tmp_1 = element;
        // Inline function 'kotlin.math.max' call
        var b = element.hp_1 - e.dmg_1;
        tmp_1.hp_1 = Math.max(1.0, b);
        element.hurt_1 = 0.2;
      }
    }
    var tmp_2 = e.x_1;
    var tmp_3 = e.y_1;
    ev($this, tmp_2, tmp_3, VOID, World$unleash$lambda(e));
    e.hp_1 = 0.0;
    var tmp_4 = e.x_1;
    var tmp_5 = e.y_1;
    ev($this, tmp_4, tmp_5, VOID, World$unleash$lambda_0(e));
  } else if (e.k_1.brain_1.equals(Brain_SHOOTER_getInstance()) || lob) {
    var tmp_6 = e.x_1;
    // Inline function 'kotlin.math.cos' call
    var x_0 = e.ang_1;
    var hx = tmp_6 + Math.cos(x_0) * 30;
    var tmp_7 = e.y_1;
    // Inline function 'kotlin.math.sin' call
    var x_1 = e.ang_1;
    var hy = tmp_7 + Math.sin(x_1) * 30;
    var hz = e.z_1 + e.get_height_e7t92o_k$() * 0.65;
    if (e.k_1.id_1 === 'milho') {
      // Inline function 'kotlin.math.max' call
      var b_0 = dist($this, tx, ty, hx, hy);
      var d = Math.max(1.0, b_0);
      var tmp0_0 = $this.shots_1;
      // Inline function 'kotlin.collections.plusAssign' call
      var element_0 = new Shot(next($this), 'eshot', '', e.k_1.id_1, hx, hy, hz, (tx - hx) / d * 440, (ty - hy) / d * 440, (tz + 55 - hz) / d * 440, 1.3, e.dmg_1, 0.0, Effect_NONE_getInstance(), false, 0);
      tmp0_0.add_utx5q5_k$(element_0);
    } else {
      var n = lob ? 3 : 1;
      var inductionVariable = 0;
      if (inductionVariable < n)
        do {
          var i = inductionVariable;
          inductionVariable = inductionVariable + 1 | 0;
          var time = 0.95;
          var g = 1900.0;
          var gx = tx + (i === 0 ? 0 : $this.r_1.nextInt_ak696k_k$(-190, 190));
          var gy = ty + (i === 0 ? 0 : $this.r_1.nextInt_ak696k_k$(-190, 190));
          var tmp0_1 = $this.shots_1;
          // Inline function 'kotlin.collections.plusAssign' call
          var element_1 = new Shot(next($this), 'elob', '', e.k_1.id_1, hx, hy, hz, (gx - hx) / time, (gy - hy) / time, (tz + 10 - hz) / time + g * time / 2, time, e.dmg_1 * 0.8, 95.0, Effect_NONE_getInstance(), false, 0);
          tmp0_1.add_utx5q5_k$(element_1);
          ev($this, gx, gy, VOID, World$unleash$lambda_1(gx, gy, tz, time));
        }
         while (inductionVariable < n);
    }
  } else {
    var reach = e.k_1.range_1 * (e.mod_1 === 3 ? 1.25 : 1.0) + 34;
    var _iterator__ex2g4s_1 = $this.players_1.get_values_ksazhn_k$().iterator_jk1svi_k$();
    while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
      var pl_0 = _iterator__ex2g4s_1.next_20eer_k$();
      var tmp_8;
      if (dist($this, pl_0.x_1, pl_0.y_1, e.x_1, e.y_1) < reach) {
        // Inline function 'kotlin.math.abs' call
        var x_2 = pl_0.z_1 - e.z_1;
        tmp_8 = Math.abs(x_2) < 90;
      } else {
        tmp_8 = false;
      }
      if (tmp_8) {
        $this.damage_5rvkzh_k$(pl_0, e.dmg_1);
      }
    }
    var tmp_9 = e.x_1;
    var tmp_10 = e.y_1;
    ev($this, tmp_9, tmp_10, VOID, World$unleash$lambda_2(e));
  }
}
function wander($this, e, dt) {
  if (e.climbing_1) {
    followE($this, e, dt);
    return Unit_instance;
  }
  e.wander_1 = e.wander_1 - dt;
  if (e.wander_1 <= 0) {
    e.wander_1 = 1.5 + $this.r_1.nextDouble_s2xvfg_k$() * 3;
    e.wa_1 = $this.r_1.nextInt_kn2qxo_k$(3) === 0 ? 9.0 : $this.r_1.nextDouble_s2xvfg_k$() * 6.28;
  }
  if (e.wa_1 < 7) {
    e.ang_1 = e.wa_1;
    e.walking_1 = true;
    // Inline function 'kotlin.math.cos' call
    var x = e.wa_1;
    var tmp = Math.cos(x) * e.speed_1 * 0.45 * dt;
    // Inline function 'kotlin.math.sin' call
    var x_0 = e.wa_1;
    var tmp$ret$1 = Math.sin(x_0);
    if (!slide($this, e, tmp, tmp$ret$1 * e.speed_1 * 0.45 * dt))
      e.wander_1 = 0.0;
  }
}
function followE($this, e, dt) {
  var tmp0_elvis_lhs = getOrNull(e.path_1, e.step_1);
  var tmp;
  if (tmp0_elvis_lhs == null) {
    // Inline function 'kotlin.run' call
    e.climbing_1 = false;
    e.path_1 = emptyList();
    return Unit_instance;
  } else {
    tmp = tmp0_elvis_lhs;
  }
  var w = tmp;
  var dx = w.x_1 - e.x_1;
  var dy = w.y_1 - e.y_1;
  var dz = w.z_1 - e.z_1;
  e.climbing_1 = !w.move_1.equals(Move_WALK_getInstance());
  e.walking_1 = true;
  var v;
  switch (w.move_1.ordinal_1) {
    case 1:
      v = 100.0;
      break;
    case 2:
      v = 600.0;
      break;
    default:
      v = e.speed_1;
      break;
  }
  // Inline function 'kotlin.math.hypot' call
  if (hypot(dx, dy) > 3) {
    var tmp_0 = e;
    // Inline function 'kotlin.math.atan2' call
    tmp_0.ang_1 = Math.atan2(dy, dx);
  }
  // Inline function 'kotlin.math.sqrt' call
  var x = dx * dx + dy * dy + dz * dz;
  var len = Math.sqrt(x);
  if (v * dt >= len) {
    e.x_1 = w.x_1;
    e.y_1 = w.y_1;
    e.z_1 = w.z_1;
    e.level_1 = w.level_1;
    e.step_1 = e.step_1 + 1 | 0;
    e.climbing_1 = false;
  } else {
    e.x_1 = e.x_1 + dx / len * v * dt;
    e.y_1 = e.y_1 + dy / len * v * dt;
    e.z_1 = e.z_1 + dz / len * v * dt;
  }
}
function separate($this) {
  var inductionVariable = 0;
  var last = $this.enemies_1.get_size_woubt6_k$() - 1 | 0;
  if (inductionVariable <= last)
    $l$loop: do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      var a = $this.enemies_1.get_c1px32_k$(i);
      if (a.get_dead_woknfx_k$() || a.climbing_1)
        continue $l$loop;
      var inductionVariable_0 = i + 1 | 0;
      var last_0 = $this.enemies_1.get_size_woubt6_k$();
      if (inductionVariable_0 < last_0)
        $l$loop_1: do {
          var j = inductionVariable_0;
          inductionVariable_0 = inductionVariable_0 + 1 | 0;
          var b = $this.enemies_1.get_c1px32_k$(j);
          if (b.get_dead_woknfx_k$() || b.climbing_1 || !(a.level_1 === b.level_1))
            continue $l$loop_1;
          var gap = (a.get_width_j0q4yl_k$() + b.get_width_j0q4yl_k$()) * 0.42;
          var dx = b.x_1 - a.x_1;
          var dy = b.y_1 - a.y_1;
          var tmp;
          // Inline function 'kotlin.math.abs' call
          if (Math.abs(dx) > gap) {
            tmp = true;
          } else {
            // Inline function 'kotlin.math.abs' call
            tmp = Math.abs(dy) > gap;
          }
          if (tmp)
            continue $l$loop_1;
          // Inline function 'kotlin.math.hypot' call
          var d = hypot(dx, dy);
          if (d < gap) {
            var k = d < 0.5 ? 1.0 : (gap - d) * 0.1;
            var tmp_0;
            if (d < 0.5) {
              // Inline function 'kotlin.math.cos' call
              var x = i * 2.4;
              tmp_0 = Math.cos(x);
            } else {
              tmp_0 = dx / d;
            }
            var ux = tmp_0;
            var tmp_1;
            if (d < 0.5) {
              // Inline function 'kotlin.math.sin' call
              var x_0 = i * 2.4;
              tmp_1 = Math.sin(x_0);
            } else {
              tmp_1 = dy / d;
            }
            var uy = tmp_1;
            slide($this, a, -ux * k, -uy * k);
            slide($this, b, ux * k, uy * k);
          }
        }
         while (inductionVariable_0 < last_0);
    }
     while (inductionVariable <= last);
}
function stepShots($this, dt) {
  var _iterator__ex2g4s = $this.shots_1.iterator_jk1svi_k$();
  $l$loop: while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
    var s = _iterator__ex2g4s.next_20eer_k$();
    s.life_1 = s.life_1 - dt;
    if (s.get_g_1mhr5q_k$()) {
      s.vz_1 = s.vz_1 - 1900 * dt;
    }
    if (s.kind_1 === 'boom' && s.life_1 <= 0 && !s.back_1) {
      s.back_1 = true;
      s.hit_1.clear_j9egeb_k$();
      s.life_1 = 1.4;
    }
    if (s.back_1) {
      var o = $this.players_1.get_wei43m_k$(s.owner_1);
      if (o == null) {
        s.life_1 = -1.0;
      } else {
        // Inline function 'kotlin.math.max' call
        var b = dist($this, o.x_1, o.y_1, s.x_1, s.y_1);
        var d = Math.max(1.0, b);
        s.vx_1 = (o.x_1 - s.x_1) / d * 900;
        s.vy_1 = (o.y_1 - s.y_1) / d * 900;
        s.vz_1 = (o.z_1 + 58 - s.z_1) * 5;
        if (d < 50)
          s.life_1 = -1.0;
      }
    }
    s.x_1 = s.x_1 + s.vx_1 * dt;
    s.y_1 = s.y_1 + s.vy_1 * dt;
    s.z_1 = s.z_1 + s.vz_1 * dt;
    var owner = $this.players_1.get_wei43m_k$(s.owner_1);
    if (s.kind_1 === 'shot' || s.kind_1 === 'boom') {
      if (owner == null) {
        s.life_1 = -1.0;
        continue $l$loop;
      }
      var _iterator__ex2g4s_0 = $this.enemies_1.iterator_jk1svi_k$();
      $l$loop_0: while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
        var e = _iterator__ex2g4s_0.next_20eer_k$();
        if (!e.get_dead_woknfx_k$() && !s.hit_1.contains_aljjnj_k$(e.id_1) && dist($this, e.x_1, e.y_1, s.x_1, s.y_1) < e.get_width_j0q4yl_k$() * 0.5 + 26 && s.z_1 > e.z_1 - 20 && s.z_1 < e.z_1 + e.get_height_e7t92o_k$() + 40) {
          var tmp0 = s.hit_1;
          // Inline function 'kotlin.collections.plusAssign' call
          var element = e.id_1;
          tmp0.add_utx5q5_k$(element);
          strike($this, owner, e, s.dmg_1, s.head_1 && e.id_1 === s.target_1, Catalog_getInstance().weaponById_1.get_wei43m_k$(s.weapon_1));
          if (s.kind_1 === 'shot') {
            s.life_1 = -1.0;
            break $l$loop_0;
          }
        }
      }
    } else if (s.kind_1 === 'eshot') {
      var _iterator__ex2g4s_1 = $this.players_1.get_values_ksazhn_k$().iterator_jk1svi_k$();
      $l$loop_1: while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
        var pl = _iterator__ex2g4s_1.next_20eer_k$();
        if (dist($this, pl.x_1, pl.y_1, s.x_1, s.y_1) < 38 && s.z_1 > pl.z_1 - 10 && s.z_1 < pl.z_1 + 120 && pl.get_alive_iooomc_k$()) {
          $this.damage_5rvkzh_k$(pl, s.dmg_1);
          s.life_1 = -1.0;
          break $l$loop_1;
        }
      }
    } else if (s.life_1 <= 0) {
      var tmp = s.x_1;
      var tmp_0 = s.y_1;
      ev($this, tmp, tmp_0, VOID, World$stepShots$lambda(s));
      if (s.kind_1 === 'lob' && !(owner == null)) {
        // Inline function 'kotlin.collections.forEach' call
        var _iterator__ex2g4s_2 = near($this, s.x_1, s.y_1, s.z_1 - 20, s.aoe_1).iterator_jk1svi_k$();
        while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
          var element_0 = _iterator__ex2g4s_2.next_20eer_k$();
          strike($this, owner, element_0, s.dmg_1, s.head_1 && element_0.id_1 === s.target_1, Catalog_getInstance().weaponById_1.get_wei43m_k$(s.weapon_1));
        }
      } else if (s.kind_1 === 'elob') {
        var _iterator__ex2g4s_3 = $this.players_1.get_values_ksazhn_k$().iterator_jk1svi_k$();
        while (_iterator__ex2g4s_3.hasNext_bitz1p_k$()) {
          var pl_0 = _iterator__ex2g4s_3.next_20eer_k$();
          var tmp_1;
          if (dist($this, pl_0.x_1, pl_0.y_1, s.x_1, s.y_1) < s.aoe_1) {
            // Inline function 'kotlin.math.abs' call
            var x = pl_0.z_1 - s.z_1;
            tmp_1 = Math.abs(x) < 90;
          } else {
            tmp_1 = false;
          }
          if (tmp_1) {
            $this.damage_5rvkzh_k$(pl_0, s.dmg_1);
          }
        }
      }
    }
  }
  removeAll($this.shots_1, World$stepShots$lambda_0);
}
function stepZones($this, dt) {
  var _iterator__ex2g4s = $this.zones_1.iterator_jk1svi_k$();
  $l$loop: while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
    var z = _iterator__ex2g4s.next_20eer_k$();
    z.life_1 = z.life_1 - dt;
    z.tick_1 = z.tick_1 - dt;
    if (z.tick_1 <= 0) {
      z.tick_1 = 0.4;
      var tmp0_elvis_lhs = $this.players_1.get_wei43m_k$(z.owner_1);
      var tmp;
      if (tmp0_elvis_lhs == null) {
        continue $l$loop;
      } else {
        tmp = tmp0_elvis_lhs;
      }
      var o = tmp;
      // Inline function 'kotlin.collections.forEach' call
      var _iterator__ex2g4s_0 = near($this, z.x_1, z.y_1, z.z_1, z.r_1).iterator_jk1svi_k$();
      while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
        var element = _iterator__ex2g4s_0.next_20eer_k$();
        strike($this, o, element, z.dps_1 * 0.4, false, null);
        element.burn_1 = 1.5;
        element.burnDmg_1 = z.dps_1 * 0.2;
      }
    }
  }
  removeAll($this.zones_1, World$stepZones$lambda);
}
function stepPickups($this, dt) {
  var _iterator__ex2g4s = $this.pickups_1.iterator_jk1svi_k$();
  $l$loop_0: while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
    var c = _iterator__ex2g4s.next_20eer_k$();
    c.life_1 = c.life_1 - dt;
    if (!(c.vz_1 === 0.0) || c.z_1 > c.floor_1 + 14) {
      c.vz_1 = c.vz_1 - 1500 * dt;
      c.x_1 = c.x_1 + c.vx_1 * dt;
      c.y_1 = c.y_1 + c.vy_1 * dt;
      c.z_1 = c.z_1 + c.vz_1 * dt;
      if (c.z_1 <= c.floor_1 + 14) {
        c.z_1 = c.floor_1 + 14;
        if (c.vz_1 < -160) {
          c.vz_1 = -c.vz_1 * 0.4;
          c.vx_1 = c.vx_1 * 0.5;
          c.vy_1 = c.vy_1 * 0.5;
        } else {
          c.vz_1 = 0.0;
          c.vx_1 = 0.0;
          c.vy_1 = 0.0;
        }
      }
    }
    if (c.life_1 > 44.4)
      continue $l$loop_0;
    // Inline function 'kotlin.collections.filter' call
    var tmp0 = $this.players_1.get_values_ksazhn_k$();
    // Inline function 'kotlin.collections.filterTo' call
    var destination = ArrayList_init_$Create$();
    var _iterator__ex2g4s_0 = tmp0.iterator_jk1svi_k$();
    while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
      var element = _iterator__ex2g4s_0.next_20eer_k$();
      var tmp;
      if (element.get_alive_iooomc_k$()) {
        // Inline function 'kotlin.math.abs' call
        var x = element.z_1 - c.floor_1;
        tmp = Math.abs(x) < 60;
      } else {
        tmp = false;
      }
      if (tmp) {
        destination.add_utx5q5_k$(element);
      }
    }
    var tmp$ret$4;
    $l$block_0: {
      // Inline function 'kotlin.collections.minByOrNull' call
      var iterator = destination.iterator_jk1svi_k$();
      if (!iterator.hasNext_bitz1p_k$()) {
        tmp$ret$4 = null;
        break $l$block_0;
      }
      var minElem = iterator.next_20eer_k$();
      if (!iterator.hasNext_bitz1p_k$()) {
        tmp$ret$4 = minElem;
        break $l$block_0;
      }
      var it = minElem;
      var minValue = dist($this, it.x_1, it.y_1, c.x_1, c.y_1);
      do {
        var e = iterator.next_20eer_k$();
        var v = dist($this, e.x_1, e.y_1, c.x_1, c.y_1);
        if (compareTo(minValue, v) > 0) {
          minElem = e;
          minValue = v;
        }
      }
       while (iterator.hasNext_bitz1p_k$());
      tmp$ret$4 = minElem;
    }
    var tmp0_elvis_lhs = tmp$ret$4;
    var tmp_0;
    if (tmp0_elvis_lhs == null) {
      continue $l$loop_0;
    } else {
      tmp_0 = tmp0_elvis_lhs;
    }
    var pl = tmp_0;
    var d = dist($this, pl.x_1, pl.y_1, c.x_1, c.y_1);
    if (d < 190) {
      // Inline function 'kotlin.math.min' call
      var b = 720 * dt;
      var s = Math.min(d, b);
      var tmp_1 = c;
      var tmp_2 = c.x_1;
      var tmp_3 = pl.x_1 - c.x_1;
      // Inline function 'kotlin.math.max' call
      tmp_1.x_1 = tmp_2 + tmp_3 / Math.max(1.0, d) * s;
      var tmp_4 = c;
      var tmp_5 = c.y_1;
      var tmp_6 = pl.y_1 - c.y_1;
      // Inline function 'kotlin.math.max' call
      tmp_4.y_1 = tmp_5 + tmp_6 / Math.max(1.0, d) * s;
      c.vx_1 = 0.0;
      c.vy_1 = 0.0;
    }
    if (d < 48) {
      c.life_1 = -1.0;
      collect($this, pl, c);
    }
  }
  removeAll($this.pickups_1, World$stepPickups$lambda);
}
function collect($this, who, c) {
  var kind = substringBefore(c.kind_1, _Char___init__impl__6a9atx(58));
  var arg = substringAfter(c.kind_1, _Char___init__impl__6a9atx(58));
  var _iterator__ex2g4s = $this.players_1.get_values_ksazhn_k$().iterator_jk1svi_k$();
  $l$loop: while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
    var pl = _iterator__ex2g4s.next_20eer_k$();
    if (!(pl === who) && (dist($this, pl.x_1, pl.y_1, who.x_1, who.y_1) > 1000 || !pl.get_alive_iooomc_k$()))
      continue $l$loop;
    switch (kind) {
      case 'coin':
        pl.p_1.earn_ddvfjg_k$(toLong(arg), 'coleta');
        break;
      case 'part':
        pl.p_1.add_hmlg0p_k$('part:' + arg, new Long(1, 0));
        pl.p_1.add_hmlg0p_k$('stat:pecas', new Long(1, 0));
        fire($this, pl, 'part', arg, 1);
        break;
      case 'food':
        if (pl === who) {
          var tmp = pl;
          var tmp0 = pl.p_1.maxHp_1pq170_k$();
          // Inline function 'kotlin.math.min' call
          var b = pl.hp_1 + pl.p_1.maxHp_1pq170_k$() * 0.3;
          tmp.hp_1 = Math.min(tmp0, b);
        }

        break;
    }
    var tmp_0 = pl.x_1;
    var tmp_1 = pl.y_1;
    var tmp_2 = pl.get_id_kntnx8_k$();
    ev($this, tmp_0, tmp_1, tmp_2, World$collect$lambda(kind, arg, c));
  }
}
function stepSurvivors($this, dt) {
  var _iterator__ex2g4s = $this.survivors_1.iterator_jk1svi_k$();
  $l$loop_0: while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
    var s = _iterator__ex2g4s.next_20eer_k$();
    var tmp0_safe_receiver = s.leader_1;
    var tmp;
    if (tmp0_safe_receiver == null) {
      tmp = null;
    } else {
      // Inline function 'kotlin.let' call
      tmp = $this.players_1.get_wei43m_k$(tmp0_safe_receiver);
    }
    var l = tmp;
    if (l == null) {
      var tmp0 = $this.players_1.get_values_ksazhn_k$();
      var tmp$ret$2;
      $l$block: {
        // Inline function 'kotlin.collections.firstOrNull' call
        var _iterator__ex2g4s_0 = tmp0.iterator_jk1svi_k$();
        while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
          var element = _iterator__ex2g4s_0.next_20eer_k$();
          var tmp_0;
          if (element.get_alive_iooomc_k$() && dist($this, element.x_1, element.y_1, s.x_1, s.y_1) < 90) {
            // Inline function 'kotlin.math.abs' call
            var x = element.z_1 - s.z_1;
            tmp_0 = Math.abs(x) < 40;
          } else {
            tmp_0 = false;
          }
          if (tmp_0) {
            tmp$ret$2 = element;
            break $l$block;
          }
        }
        tmp$ret$2 = null;
      }
      var tmp1_elvis_lhs = tmp$ret$2;
      var tmp_1;
      if (tmp1_elvis_lhs == null) {
        continue $l$loop_0;
      } else {
        tmp_1 = tmp1_elvis_lhs;
      }
      var near = tmp_1;
      s.leader_1 = near.get_id_kntnx8_k$();
      var tmp_2 = s.x_1;
      var tmp_3 = s.y_1;
      ev($this, tmp_2, tmp_3, VOID, World$stepSurvivors$lambda(s, near));
      continue $l$loop_0;
    }
    // Inline function 'kotlin.collections.filter' call
    var tmp0_0 = $this.survivors_1;
    // Inline function 'kotlin.collections.filterTo' call
    var destination = ArrayList_init_$Create$();
    var _iterator__ex2g4s_1 = tmp0_0.iterator_jk1svi_k$();
    while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
      var element_0 = _iterator__ex2g4s_1.next_20eer_k$();
      if (element_0.leader_1 === l.get_id_kntnx8_k$()) {
        destination.add_utx5q5_k$(element_0);
      }
    }
    var pos = destination.indexOf_si1fv9_k$(s);
    var i = (l.trail_1.get_size_woubt6_k$() - 1 | 0) - imul_0(4, pos + 1 | 0) | 0;
    if (i >= 0) {
      var t = l.trail_1.get_c1px32_k$(i);
      // Inline function 'kotlin.math.min' call
      var b = 9 * dt;
      var k = Math.min(1.0, b);
      s.x_1 = s.x_1 + (t[0] - s.x_1) * k;
      s.y_1 = s.y_1 + (t[1] - s.y_1) * k;
      s.z_1 = s.z_1 + (t[2] - s.z_1) * k;
    }
    var b_0 = $this.map_1.nearestBase_38dbv3_k$(s.x_1, s.y_1);
    if (dist($this, b_0.x_1, b_0.y_1, s.x_1, s.y_1) < 330.0 && s.z_1 < 20) {
      s.leader_1 = '!';
      var tmp_4 = s.x_1;
      var tmp_5 = s.y_1;
      ev($this, tmp_4, tmp_5, VOID, World$stepSurvivors$lambda_0(s));
      var _iterator__ex2g4s_2 = $this.players_1.get_values_ksazhn_k$().iterator_jk1svi_k$();
      while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
        var pl = _iterator__ex2g4s_2.next_20eer_k$();
        if (dist($this, pl.x_1, pl.y_1, s.x_1, s.y_1) < 1200) {
          pl.p_1.add_hmlg0p_k$('stat:resgates', new Long(1, 0));
          fire($this, pl, 'rescue', '', 1);
          var tmp0_1 = new Long(20, 0);
          // Inline function 'kotlin.Long.plus' call
          var other = imul_0(6, pl.p_1.get_level_ium7h7_k$());
          var tmp$ret$9 = add(tmp0_1, fromInt(other));
          if (pl.p_1.gainXp_4jqh79_k$(tmp$ret$9) > 0) {
            levelUp($this, pl);
          }
        }
      }
      dropCoins($this, s.x_1, s.y_1, 0.0, 10 + (l.p_1.get_level_ium7h7_k$() / 2 | 0) | 0);
    }
  }
  removeAll($this.survivors_1, World$stepSurvivors$lambda_1);
}
function mix($this, district) {
  var v = $this.r_1.nextInt_kn2qxo_k$(100);
  var food;
  switch (district) {
    case 1:
      food = listOf_0(['coxinha', 'pastel', 'coxinha']);
      break;
    case 2:
      food = listOf_0(['bule', 'brigadeiro']);
      break;
    case 3:
      food = listOf_0(['milho', 'gelatina', 'pastel']);
      break;
    case 4:
      food = listOf_0(['brigadeiro', 'olhudo', 'gelatina']);
      break;
    case 5:
      food = listOf_0(['jaca', 'coxinha', 'bule']);
      break;
    case 6:
      food = listOf_0(['gelatina', 'olhudo', 'brigadeiro']);
      break;
    case 7:
      food = listOf_0(['olhudo', 'jaca', 'bule', 'milho']);
      break;
    default:
      food = listOf('coxinha');
      break;
  }
  return v < (district === 0 ? 78 : 46) ? 'zumbi' : v < 62 ? 'apressado' : v < 70 && district > 0 ? 'bujao' : food.get_c1px32_k$($this.r_1.nextInt_kn2qxo_k$(food.get_size_woubt6_k$()));
}
function director($this, dt) {
  if ($this.players_1.isEmpty_y1axqb_k$())
    return Unit_instance;
  $this.spawnT_1 = $this.spawnT_1 - dt;
  if ($this.spawnT_1 <= 0) {
    $this.spawnT_1 = 0.5;
    var _iterator__ex2g4s = $this.players_1.get_values_ksazhn_k$().iterator_jk1svi_k$();
    $l$loop_0: while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
      var pl = _iterator__ex2g4s.next_20eer_k$();
      // Inline function 'kotlin.math.sin' call
      var x = $this.clock_1 / 26 + pl.x_1 / 4000;
      var tide = 0.5 + 0.5 * Math.sin(x);
      var tmp;
      if ($this.enemies_1.get_size_woubt6_k$() > 100) {
        tmp = true;
      } else {
        var tmp0 = $this.enemies_1;
        var tmp$ret$1;
        $l$block: {
          // Inline function 'kotlin.collections.count' call
          var tmp_0;
          if (isInterface(tmp0, Collection)) {
            tmp_0 = tmp0.isEmpty_y1axqb_k$();
          } else {
            tmp_0 = false;
          }
          if (tmp_0) {
            tmp$ret$1 = 0;
            break $l$block;
          }
          var count = 0;
          var _iterator__ex2g4s_0 = tmp0.iterator_jk1svi_k$();
          while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
            var element = _iterator__ex2g4s_0.next_20eer_k$();
            if (dist($this, element.x_1, element.y_1, pl.x_1, pl.y_1) < 1300) {
              count = count + 1 | 0;
              checkCountOverflow(count);
            }
          }
          tmp$ret$1 = count;
        }
        tmp = tmp$ret$1 >= Balance_instance.crowd_kdbw46_k$(pl.p_1.get_level_ium7h7_k$(), tide, isNight($this.now_1));
      }
      if (tmp)
        continue $l$loop_0;
      var a = $this.r_1.nextDouble_s2xvfg_k$() * 6.2832;
      var tmp_1 = pl.x_1;
      // Inline function 'kotlin.math.cos' call
      var x_0 = tmp_1 + Math.cos(a) * $this.r_1.nextInt_ak696k_k$(620, 1050);
      var tmp_2 = pl.y_1;
      // Inline function 'kotlin.math.sin' call
      var y = tmp_2 + Math.sin(a) * $this.r_1.nextInt_ak696k_k$(1000, 1350);
      var b = $this.map_1.nearestBase_38dbv3_k$(x_0, y);
      if (x_0 < 100 || y < 100 || x_0 > $this.map_1.width_1 - 100 || y > $this.map_1.height_1 - 100 || dist($this, b.x_1, b.y_1, x_0, y) < 330.0 + 260 || $this.map_1.groundAt_86ncka_k$(x_0, y) === 2)
        continue $l$loop_0;
      var d = $this.map_1.districtAt_cjcich_k$(x_0, y);
      // Inline function 'kotlin.collections.filter' call
      var tmp0_0 = $this.map_1.buildings_1;
      // Inline function 'kotlin.collections.filterTo' call
      var destination = ArrayList_init_$Create$();
      var _iterator__ex2g4s_1 = tmp0_0.iterator_jk1svi_k$();
      while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
        var element_0 = _iterator__ex2g4s_1.next_20eer_k$();
        var tmp_3;
        // Inline function 'kotlin.math.abs' call
        var x_1 = element_0.x_1 + element_0.w_1 / 2 - x_0;
        if (Math.abs(x_1) < 500) {
          // Inline function 'kotlin.math.abs' call
          var x_2 = element_0.y_1 - y;
          tmp_3 = Math.abs(x_2) < 500;
        } else {
          tmp_3 = false;
        }
        if (tmp_3) {
          destination.add_utx5q5_k$(element_0);
        }
      }
      var roofs = destination;
      var tmp_4;
      var tmp_5;
      // Inline function 'kotlin.collections.isNotEmpty' call
      if (!roofs.isEmpty_y1axqb_k$()) {
        tmp_5 = $this.r_1.nextInt_kn2qxo_k$(100) < 14;
      } else {
        tmp_5 = false;
      }
      if (tmp_5) {
        tmp_4 = roofs.get_c1px32_k$($this.r_1.nextInt_kn2qxo_k$(roofs.get_size_woubt6_k$())).id_1 + 1 | 0;
      } else {
        tmp_4 = 0;
      }
      var lv = tmp_4;
      var kind = mix($this, d);
      var l = $this.levelAt_7dzkyf_k$(x_0, y);
      var n = kind === 'zumbi' && lv === 0 ? $this.r_1.nextInt_ak696k_k$(1, 4) : 1;
      // Inline function 'kotlin.repeat' call
      var inductionVariable = 0;
      if (inductionVariable < n)
        do {
          var index = inductionVariable;
          inductionVariable = inductionVariable + 1 | 0;
          if (lv > 0) {
            var q = $this.map_1.roof_5hcq2s_k$(lv);
            $this.spawn_cy2plr_k$(kind, l, q.x_1 + q.w_1 / 2, q.y_1 - q.d_1 / 2, lv, 0, mod_0($this, l, kind));
          } else
            $this.spawn_cy2plr_k$(kind, l, x_0 + imul_0(index, 60), y + imul_0(index, 22), 0, 0, mod_0($this, l, kind));
        }
         while (inductionVariable < n);
    }
  }
  var tmp_6;
  var tmp0_1 = $this.survivors_1;
  var tmp$ret$13;
  $l$block_0: {
    // Inline function 'kotlin.collections.count' call
    var tmp_7;
    if (isInterface(tmp0_1, Collection)) {
      tmp_7 = tmp0_1.isEmpty_y1axqb_k$();
    } else {
      tmp_7 = false;
    }
    if (tmp_7) {
      tmp$ret$13 = 0;
      break $l$block_0;
    }
    var count_0 = 0;
    var _iterator__ex2g4s_2 = tmp0_1.iterator_jk1svi_k$();
    while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
      var element_1 = _iterator__ex2g4s_2.next_20eer_k$();
      if (element_1.leader_1 == null) {
        count_0 = count_0 + 1 | 0;
        checkCountOverflow(count_0);
      }
    }
    tmp$ret$13 = count_0;
  }
  if (tmp$ret$13 < 5) {
    tmp_6 = $this.r_1.nextDouble_s2xvfg_k$() < dt * 0.3;
  } else {
    tmp_6 = false;
  }
  if (tmp_6) {
    var pl_0 = elementAt($this.players_1.get_values_ksazhn_k$(), $this.r_1.nextInt_kn2qxo_k$($this.players_1.get_size_woubt6_k$()));
    if ($this.r_1.nextInt_kn2qxo_k$(100) < 55) {
      // Inline function 'kotlin.collections.filter' call
      var tmp0_2 = $this.map_1.buildings_1;
      // Inline function 'kotlin.collections.filterTo' call
      var destination_0 = ArrayList_init_$Create$();
      var _iterator__ex2g4s_3 = tmp0_2.iterator_jk1svi_k$();
      while (_iterator__ex2g4s_3.hasNext_bitz1p_k$()) {
        var element_2 = _iterator__ex2g4s_3.next_20eer_k$();
        var tmp_8;
        var containsArg = dist($this, element_2.x_1, element_2.y_1, pl_0.x_1, pl_0.y_1);
        if (700.0 <= containsArg ? containsArg <= 4200.0 : false) {
          var tmp0_3 = $this.survivors_1;
          var tmp$ret$18;
          $l$block_2: {
            // Inline function 'kotlin.collections.none' call
            var tmp_9;
            if (isInterface(tmp0_3, Collection)) {
              tmp_9 = tmp0_3.isEmpty_y1axqb_k$();
            } else {
              tmp_9 = false;
            }
            if (tmp_9) {
              tmp$ret$18 = true;
              break $l$block_2;
            }
            var _iterator__ex2g4s_4 = tmp0_3.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_4.hasNext_bitz1p_k$()) {
              var element_3 = _iterator__ex2g4s_4.next_20eer_k$();
              if (dist($this, element_3.x_1, element_3.y_1, element_2.x_1, element_2.y_1) < 900) {
                tmp$ret$18 = false;
                break $l$block_2;
              }
            }
            tmp$ret$18 = true;
          }
          tmp_8 = tmp$ret$18;
        } else {
          tmp_8 = false;
        }
        if (tmp_8) {
          destination_0.add_utx5q5_k$(element_2);
        }
      }
      var o = destination_0;
      // Inline function 'kotlin.collections.isNotEmpty' call
      if (!o.isEmpty_y1axqb_k$()) {
        var b_0 = o.get_c1px32_k$($this.r_1.nextInt_kn2qxo_k$(o.get_size_woubt6_k$()));
        var tmp0_4 = $this.survivors_1;
        // Inline function 'kotlin.collections.plusAssign' call
        var element_4 = new Survivor(next($this), $this.r_1.nextInt_kn2qxo_k$(8), b_0.x_1 + 60 + $this.r_1.nextDouble_s2xvfg_k$() * (b_0.w_1 - 120), b_0.y_1 - b_0.d_1 * 0.4, b_0.h_1, null);
        tmp0_4.add_utx5q5_k$(element_4);
      }
    } else {
      // Inline function 'kotlin.collections.filter' call
      var tmp0_5 = $this.map_1.spots_1;
      // Inline function 'kotlin.collections.filterTo' call
      var destination_1 = ArrayList_init_$Create$();
      var _iterator__ex2g4s_5 = tmp0_5.iterator_jk1svi_k$();
      while (_iterator__ex2g4s_5.hasNext_bitz1p_k$()) {
        var element_5 = _iterator__ex2g4s_5.next_20eer_k$();
        var tmp_10;
        var containsArg_0 = dist($this, element_5[0], element_5[1], pl_0.x_1, pl_0.y_1);
        if (700.0 <= containsArg_0 ? containsArg_0 <= 4200.0 : false) {
          var tmp0_6 = $this.survivors_1;
          var tmp$ret$25;
          $l$block_4: {
            // Inline function 'kotlin.collections.none' call
            var tmp_11;
            if (isInterface(tmp0_6, Collection)) {
              tmp_11 = tmp0_6.isEmpty_y1axqb_k$();
            } else {
              tmp_11 = false;
            }
            if (tmp_11) {
              tmp$ret$25 = true;
              break $l$block_4;
            }
            var _iterator__ex2g4s_6 = tmp0_6.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_6.hasNext_bitz1p_k$()) {
              var element_6 = _iterator__ex2g4s_6.next_20eer_k$();
              if (dist($this, element_6.x_1, element_6.y_1, element_5[0], element_5[1]) < 900) {
                tmp$ret$25 = false;
                break $l$block_4;
              }
            }
            tmp$ret$25 = true;
          }
          tmp_10 = tmp$ret$25;
        } else {
          tmp_10 = false;
        }
        if (tmp_10) {
          destination_1.add_utx5q5_k$(element_5);
        }
      }
      var o_0 = destination_1;
      // Inline function 'kotlin.collections.isNotEmpty' call
      if (!o_0.isEmpty_y1axqb_k$()) {
        var q_0 = o_0.get_c1px32_k$($this.r_1.nextInt_kn2qxo_k$(o_0.get_size_woubt6_k$()));
        var f = $this.map_1.free_f09nf8_k$(q_0[0], q_0[1]);
        var tmp0_7 = $this.survivors_1;
        // Inline function 'kotlin.collections.plusAssign' call
        var element_7 = new Survivor(next($this), $this.r_1.nextInt_kn2qxo_k$(8), f[0], f[1], 0.0, null);
        tmp0_7.add_utx5q5_k$(element_7);
      }
    }
  }
  removeAll($this.survivors_1, World$director$lambda($this));
  var _iterator__ex2g4s_7 = $this.players_1.get_values_ksazhn_k$().iterator_jk1svi_k$();
  $l$loop_1: while (_iterator__ex2g4s_7.hasNext_bitz1p_k$()) {
    var pl_1 = _iterator__ex2g4s_7.next_20eer_k$();
    var m = Missions_getInstance().story_vzz98h_k$(pl_1.p_1);
    var tmp0_elvis_lhs = getOrNull(m.goals_1, convertToInt(pl_1.p_1.get_6bo4tg_k$('story:g')));
    var tmp_12;
    if (tmp0_elvis_lhs == null) {
      continue $l$loop_1;
    } else {
      tmp_12 = tmp0_elvis_lhs;
    }
    var g = tmp_12;
    var tmp_13;
    if (g.kind_1 === 'boss') {
      var tmp0_8 = $this.enemies_1;
      var tmp$ret$29;
      $l$block_6: {
        // Inline function 'kotlin.collections.none' call
        var tmp_14;
        if (isInterface(tmp0_8, Collection)) {
          tmp_14 = tmp0_8.isEmpty_y1axqb_k$();
        } else {
          tmp_14 = false;
        }
        if (tmp_14) {
          tmp$ret$29 = true;
          break $l$block_6;
        }
        var _iterator__ex2g4s_8 = tmp0_8.iterator_jk1svi_k$();
        while (_iterator__ex2g4s_8.hasNext_bitz1p_k$()) {
          var element_8 = _iterator__ex2g4s_8.next_20eer_k$();
          if (element_8.k_1.id_1 === g.target_1) {
            tmp$ret$29 = false;
            break $l$block_6;
          }
        }
        tmp$ret$29 = true;
      }
      tmp_13 = tmp$ret$29;
    } else {
      tmp_13 = false;
    }
    if (tmp_13) {
      var q_1 = $this.bossSpot_8wnoru_k$(m);
      if (dist($this, pl_1.x_1, pl_1.y_1, q_1[0], q_1[1]) < 1500) {
        boss($this, g.target_1, q_1[0], q_1[1]);
      }
    }
  }
  $this.bossT_1 = $this.bossT_1 - dt;
  if ($this.bossT_1 <= 0) {
    $this.bossT_1 = 480.0;
    var tmp0_9 = $this.enemies_1;
    var tmp$ret$31;
    $l$block_8: {
      // Inline function 'kotlin.collections.none' call
      var tmp_15;
      if (isInterface(tmp0_9, Collection)) {
        tmp_15 = tmp0_9.isEmpty_y1axqb_k$();
      } else {
        tmp_15 = false;
      }
      if (tmp_15) {
        tmp$ret$31 = true;
        break $l$block_8;
      }
      var _iterator__ex2g4s_9 = tmp0_9.iterator_jk1svi_k$();
      while (_iterator__ex2g4s_9.hasNext_bitz1p_k$()) {
        var element_9 = _iterator__ex2g4s_9.next_20eer_k$();
        if (element_9.k_1.brain_1.equals(Brain_BOSS_getInstance())) {
          tmp$ret$31 = false;
          break $l$block_8;
        }
      }
      tmp$ret$31 = true;
    }
    if (tmp$ret$31) {
      var pl_2 = elementAt($this.players_1.get_values_ksazhn_k$(), $this.r_1.nextInt_kn2qxo_k$($this.players_1.get_size_woubt6_k$()));
      var a_0 = $this.r_1.nextDouble_s2xvfg_k$() * 6.28;
      var tmp_16 = Catalog_getInstance().bosses_1.get_c1px32_k$($this.r_1.nextInt_kn2qxo_k$(Catalog_getInstance().bosses_1.get_size_woubt6_k$()));
      var tmp_17 = pl_2.x_1;
      // Inline function 'kotlin.math.cos' call
      var tmp$ret$33 = Math.cos(a_0);
      var tmp_18 = coerceIn(tmp_17 + tmp$ret$33 * 1500, 600.0, $this.map_1.width_1 - 600);
      var tmp_19 = pl_2.y_1;
      // Inline function 'kotlin.math.sin' call
      var tmp$ret$34 = Math.sin(a_0);
      boss($this, tmp_16, tmp_18, coerceIn(tmp_19 + tmp$ret$34 * 1500, 600.0, $this.map_1.height_1 - 2600));
    }
  }
  hordes($this, dt);
}
function boss($this, kind, x0, y0) {
  var q = $this.map_1.free_f09nf8_k$(x0, y0);
  var x = q[0];
  var y = q[1];
  var e = $this.spawn$default_n5ne1x_k$(kind, $this.levelAt_7dzkyf_k$(x, y) + 1 | 0, x, y);
  var tmp0 = $this.players_1.get_values_ksazhn_k$();
  var tmp$ret$0;
  $l$block: {
    // Inline function 'kotlin.collections.count' call
    var tmp;
    if (isInterface(tmp0, Collection)) {
      tmp = tmp0.isEmpty_y1axqb_k$();
    } else {
      tmp = false;
    }
    if (tmp) {
      tmp$ret$0 = 0;
      break $l$block;
    }
    var count = 0;
    var _iterator__ex2g4s = tmp0.iterator_jk1svi_k$();
    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
      var element = _iterator__ex2g4s.next_20eer_k$();
      if (dist($this, element.x_1, element.y_1, x, y) < 3000) {
        count = count + 1 | 0;
        checkCountOverflow(count);
      }
    }
    tmp$ret$0 = count;
  }
  var n = coerceAtLeast(tmp$ret$0, 1);
  e.maxHp_1 = e.maxHp_1 * (1 + 0.65 * (n - 1 | 0));
  e.hp_1 = e.maxHp_1;
  // Inline function 'kotlin.collections.forEach' call
  var _iterator__ex2g4s_0 = $this.players_1.get_values_ksazhn_k$().iterator_jk1svi_k$();
  while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
    var element_0 = _iterator__ex2g4s_0.next_20eer_k$();
    toast($this, element_0.get_id_kntnx8_k$(), 'boss', e.k_1.name_1, $this.map_1.districts_1.get_c1px32_k$($this.map_1.districtAt_cjcich_k$(x, y)).name_1);
  }
}
function hordes($this, dt) {
  var h = $this.horde_1;
  if (h == null) {
    var tmp = $this;
    var tmp_0 = $this.hordeT_1;
    var tmp_1;
    var tmp0 = $this.players_1.get_values_ksazhn_k$();
    var tmp$ret$0;
    $l$block_0: {
      // Inline function 'kotlin.collections.any' call
      var tmp_2;
      if (isInterface(tmp0, Collection)) {
        tmp_2 = tmp0.isEmpty_y1axqb_k$();
      } else {
        tmp_2 = false;
      }
      if (tmp_2) {
        tmp$ret$0 = false;
        break $l$block_0;
      }
      var _iterator__ex2g4s = tmp0.iterator_jk1svi_k$();
      while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
        var element = _iterator__ex2g4s.next_20eer_k$();
        var g = getOrNull(Missions_getInstance().story_vzz98h_k$(element.p_1).goals_1, convertToInt(element.p_1.get_6bo4tg_k$('story:g')));
        if ((g == null ? null : g.kind_1) === 'horde') {
          tmp$ret$0 = true;
          break $l$block_0;
        }
      }
      tmp$ret$0 = false;
    }
    if (tmp$ret$0) {
      tmp_1 = 8;
    } else {
      tmp_1 = 1;
    }
    tmp.hordeT_1 = tmp_0 - dt * tmp_1;
    if ($this.hordeT_1 <= 0) {
      $this.hordeT_1 = 330.0;
      var pl = elementAt($this.players_1.get_values_ksazhn_k$(), $this.r_1.nextInt_kn2qxo_k$($this.players_1.get_size_woubt6_k$()));
      var b = $this.map_1.nearestBase_38dbv3_k$(pl.x_1, pl.y_1);
      var tmp_3;
      if (dist($this, b.x_1, b.y_1, pl.x_1, pl.y_1) < 330.0 + 300 || !pl.get_alive_iooomc_k$()) {
        tmp_3 = true;
      } else {
        var tmp0_0 = $this.enemies_1;
        var tmp$ret$2;
        $l$block_2: {
          // Inline function 'kotlin.collections.any' call
          var tmp_4;
          if (isInterface(tmp0_0, Collection)) {
            tmp_4 = tmp0_0.isEmpty_y1axqb_k$();
          } else {
            tmp_4 = false;
          }
          if (tmp_4) {
            tmp$ret$2 = false;
            break $l$block_2;
          }
          var _iterator__ex2g4s_0 = tmp0_0.iterator_jk1svi_k$();
          while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
            var element_0 = _iterator__ex2g4s_0.next_20eer_k$();
            if (element_0.k_1.brain_1.equals(Brain_BOSS_getInstance()) && dist($this, element_0.x_1, element_0.y_1, pl.x_1, pl.y_1) < 2000) {
              tmp$ret$2 = true;
              break $l$block_2;
            }
          }
          tmp$ret$2 = false;
        }
        tmp_3 = tmp$ret$2;
      }
      if (tmp_3) {
        $this.hordeT_1 = 25.0;
        return Unit_instance;
      }
      $this.horde_1 = new Horde(next($this), pl.x_1, pl.y_1, 0, 0);
      // Inline function 'kotlin.collections.forEach' call
      var _iterator__ex2g4s_1 = $this.players_1.get_values_ksazhn_k$().iterator_jk1svi_k$();
      while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
        var element_1 = _iterator__ex2g4s_1.next_20eer_k$();
        toast($this, element_1.get_id_kntnx8_k$(), 'horde', 'Horda chegando!', $this.map_1.districts_1.get_c1px32_k$($this.map_1.districtAt_cjcich_k$(pl.x_1, pl.y_1)).name_1);
      }
    }
    return Unit_instance;
  }
  // Inline function 'kotlin.collections.forEach' call
  var _iterator__ex2g4s_2 = $this.players_1.get_values_ksazhn_k$().iterator_jk1svi_k$();
  while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
    var element_2 = _iterator__ex2g4s_2.next_20eer_k$();
    if (element_2.get_alive_iooomc_k$() && dist($this, element_2.x_1, element_2.y_1, h.x_1, h.y_1) < 1600) {
      var tmp0_1 = h.here_1;
      // Inline function 'kotlin.collections.plusAssign' call
      var element_3 = element_2.get_id_kntnx8_k$();
      tmp0_1.add_utx5q5_k$(element_3);
    }
  }
  var tmp0_2 = $this.players_1.get_values_ksazhn_k$();
  var tmp$ret$9;
  $l$block_4: {
    // Inline function 'kotlin.collections.none' call
    var tmp_5;
    if (isInterface(tmp0_2, Collection)) {
      tmp_5 = tmp0_2.isEmpty_y1axqb_k$();
    } else {
      tmp_5 = false;
    }
    if (tmp_5) {
      tmp$ret$9 = true;
      break $l$block_4;
    }
    var _iterator__ex2g4s_3 = tmp0_2.iterator_jk1svi_k$();
    while (_iterator__ex2g4s_3.hasNext_bitz1p_k$()) {
      var element_4 = _iterator__ex2g4s_3.next_20eer_k$();
      if (element_4.get_alive_iooomc_k$() && dist($this, element_4.x_1, element_4.y_1, h.x_1, h.y_1) < 1900) {
        tmp$ret$9 = false;
        break $l$block_4;
      }
    }
    tmp$ret$9 = true;
  }
  if (tmp$ret$9) {
    $this.horde_1 = null;
    return Unit_instance;
  }
  var tmp0_3 = $this.enemies_1;
  var tmp$ret$11;
  $l$block_6: {
    // Inline function 'kotlin.collections.none' call
    var tmp_6;
    if (isInterface(tmp0_3, Collection)) {
      tmp_6 = tmp0_3.isEmpty_y1axqb_k$();
    } else {
      tmp_6 = false;
    }
    if (tmp_6) {
      tmp$ret$11 = true;
      break $l$block_6;
    }
    var _iterator__ex2g4s_4 = tmp0_3.iterator_jk1svi_k$();
    while (_iterator__ex2g4s_4.hasNext_bitz1p_k$()) {
      var element_5 = _iterator__ex2g4s_4.next_20eer_k$();
      if (element_5.hordeId_1 === h.id_1 && !element_5.get_dead_woknfx_k$()) {
        tmp$ret$11 = false;
        break $l$block_6;
      }
    }
    tmp$ret$11 = true;
  }
  if (tmp$ret$11)
    h.left_1 = 0;
  if (h.left_1 <= 0) {
    if (h.wave_1 === 3) {
      var _iterator__ex2g4s_5 = h.here_1.iterator_jk1svi_k$();
      $l$loop_0: while (_iterator__ex2g4s_5.hasNext_bitz1p_k$()) {
        var id = _iterator__ex2g4s_5.next_20eer_k$();
        var tmp0_elvis_lhs = $this.players_1.get_wei43m_k$(id);
        var tmp_7;
        if (tmp0_elvis_lhs == null) {
          continue $l$loop_0;
        } else {
          tmp_7 = tmp0_elvis_lhs;
        }
        var pl_0 = tmp_7;
        if (dist($this, pl_0.x_1, pl_0.y_1, h.x_1, h.y_1) > 2200)
          continue $l$loop_0;
        pl_0.p_1.add_hmlg0p_k$('stat:hordas', new Long(1, 0));
        var tmp0_4 = new Long(15, 0);
        // Inline function 'kotlin.Long.plus' call
        var other = pl_0.p_1.get_level_ium7h7_k$();
        var tmp$ret$13 = add(tmp0_4, fromInt(other));
        pl_0.p_1.earn_ddvfjg_k$(tmp$ret$13, 'horda');
        pl_0.p_1.add_hmlg0p_k$('part:retalho', new Long(2, 0));
        fire($this, pl_0, 'horde', '', 1);
        toast($this, id, 'hordewin', 'Horda vencida!', '+' + (15 + pl_0.p_1.get_level_ium7h7_k$() | 0));
      }
      $this.horde_1 = null;
      return Unit_instance;
    }
    h.wave_1 = h.wave_1 + 1 | 0;
    var n = (6 + imul_0(3, h.wave_1) | 0) + imul_0(3, h.here_1.get_size_woubt6_k$() - 1 | 0) | 0;
    h.left_1 = n;
    // Inline function 'kotlin.collections.filter' call
    var tmp0_5 = $this.players_1.get_values_ksazhn_k$();
    // Inline function 'kotlin.collections.filterTo' call
    var destination = ArrayList_init_$Create$();
    var _iterator__ex2g4s_6 = tmp0_5.iterator_jk1svi_k$();
    while (_iterator__ex2g4s_6.hasNext_bitz1p_k$()) {
      var element_6 = _iterator__ex2g4s_6.next_20eer_k$();
      if (element_6.get_alive_iooomc_k$()) {
        destination.add_utx5q5_k$(element_6);
      }
    }
    var tmp$ret$17;
    $l$block_8: {
      // Inline function 'kotlin.collections.minByOrNull' call
      var iterator = destination.iterator_jk1svi_k$();
      if (!iterator.hasNext_bitz1p_k$()) {
        tmp$ret$17 = null;
        break $l$block_8;
      }
      var minElem = iterator.next_20eer_k$();
      if (!iterator.hasNext_bitz1p_k$()) {
        tmp$ret$17 = minElem;
        break $l$block_8;
      }
      var it = minElem;
      var minValue = dist($this, it.x_1, it.y_1, h.x_1, h.y_1);
      do {
        var e = iterator.next_20eer_k$();
        var v = dist($this, e.x_1, e.y_1, h.x_1, h.y_1);
        if (compareTo(minValue, v) > 0) {
          minElem = e;
          minValue = v;
        }
      }
       while (iterator.hasNext_bitz1p_k$());
      tmp$ret$17 = minElem;
    }
    var c = ensureNotNull(tmp$ret$17);
    var l = $this.levelAt_7dzkyf_k$(h.x_1, h.y_1);
    // Inline function 'kotlin.repeat' call
    var inductionVariable = 0;
    if (inductionVariable < n)
      do {
        var index = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var a = index * 6.2832 / n;
        var kind = $this.r_1.nextInt_kn2qxo_k$(3) === 0 ? mix($this, $this.map_1.districtAt_cjcich_k$(h.x_1, h.y_1)) : $this.r_1.nextInt_kn2qxo_k$(3) === 0 ? 'apressado' : 'zumbi';
        var tmp_8 = c.x_1;
        // Inline function 'kotlin.math.cos' call
        var tmp_9 = tmp_8 + Math.cos(a) * (680 + $this.r_1.nextInt_ak696k_k$(0, 260) | 0);
        var tmp_10 = c.y_1;
        // Inline function 'kotlin.math.sin' call
        var tmp$ret$23 = Math.sin(a);
        $this.spawn_cy2plr_k$(kind, l, tmp_9, tmp_10 + tmp$ret$23 * (900 + $this.r_1.nextInt_ak696k_k$(0, 260) | 0), 0, h.id_1, mod_0($this, l, kind));
      }
       while (inductionVariable < n);
    // Inline function 'kotlin.collections.forEach' call
    var _iterator__ex2g4s_7 = $this.players_1.get_values_ksazhn_k$().iterator_jk1svi_k$();
    while (_iterator__ex2g4s_7.hasNext_bitz1p_k$()) {
      var element_7 = _iterator__ex2g4s_7.next_20eer_k$();
      if (dist($this, element_7.x_1, element_7.y_1, h.x_1, h.y_1) < 2000) {
        toast($this, element_7.get_id_kntnx8_k$(), 'wave', 'Onda ' + h.wave_1 + ' de 3');
      }
    }
  }
}
function guide($this, pl) {
  var tmp0 = $this.survivors_1;
  var tmp$ret$0;
  $l$block_0: {
    // Inline function 'kotlin.collections.any' call
    var tmp;
    if (isInterface(tmp0, Collection)) {
      tmp = tmp0.isEmpty_y1axqb_k$();
    } else {
      tmp = false;
    }
    if (tmp) {
      tmp$ret$0 = false;
      break $l$block_0;
    }
    var _iterator__ex2g4s = tmp0.iterator_jk1svi_k$();
    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
      var element = _iterator__ex2g4s.next_20eer_k$();
      if (element.leader_1 === pl.get_id_kntnx8_k$()) {
        tmp$ret$0 = true;
        break $l$block_0;
      }
    }
    tmp$ret$0 = false;
  }
  if (tmp$ret$0) {
    var b = $this.map_1.nearestBase_38dbv3_k$(pl.x_1, pl.y_1);
    // Inline function 'kotlin.doubleArrayOf' call
    return new Float64Array([b.x_1, b.y_1 + 100, 0.0]);
  }
  var m = Missions_getInstance().story_vzz98h_k$(pl.p_1);
  var tmp0_elvis_lhs = getOrNull(m.goals_1, convertToInt(pl.p_1.get_6bo4tg_k$('story:g')));
  var tmp_0;
  if (tmp0_elvis_lhs == null) {
    return null;
  } else {
    tmp_0 = tmp0_elvis_lhs;
  }
  var g = tmp_0;
  var tmp_1;
  switch (g.kind_1) {
    case 'district':
      // Inline function 'kotlin.let' call

      var it = $this.map_1.bases_1.get_c1px32_k$(toInt(g.target_1));
      // Inline function 'kotlin.doubleArrayOf' call

      tmp_1 = new Float64Array([it.x_1, it.y_1 + 100, 0.0]);
      break;
    case 'boss':
      var tmp0_0 = $this.enemies_1;
      var tmp$ret$6;
      $l$block_1: {
        // Inline function 'kotlin.collections.firstOrNull' call
        var _iterator__ex2g4s_0 = tmp0_0.iterator_jk1svi_k$();
        while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
          var element_0 = _iterator__ex2g4s_0.next_20eer_k$();
          if (element_0.k_1.id_1 === g.target_1 && !element_0.get_dead_woknfx_k$()) {
            tmp$ret$6 = element_0;
            break $l$block_1;
          }
        }
        tmp$ret$6 = null;
      }

      var tmp2_safe_receiver = tmp$ret$6;
      var tmp_2;
      if (tmp2_safe_receiver == null) {
        tmp_2 = null;
      } else {
        // Inline function 'kotlin.let' call
        // Inline function 'kotlin.doubleArrayOf' call
        tmp_2 = new Float64Array([tmp2_safe_receiver.x_1, tmp2_safe_receiver.y_1, tmp2_safe_receiver.z_1]);
      }

      var tmp3_elvis_lhs = tmp_2;
      var tmp_3;
      if (tmp3_elvis_lhs == null) {
        // Inline function 'kotlin.let' call
        var it_0 = $this.bossSpot_8wnoru_k$(m);
        // Inline function 'kotlin.doubleArrayOf' call
        tmp_3 = new Float64Array([it_0[0], it_0[1], 0.0]);
      } else {
        tmp_3 = tmp3_elvis_lhs;
      }

      tmp_1 = tmp_3;
      break;
    case 'rescue':
      // Inline function 'kotlin.collections.filter' call

      var tmp0_1 = $this.survivors_1;
      // Inline function 'kotlin.collections.filterTo' call

      var destination = ArrayList_init_$Create$();
      var _iterator__ex2g4s_1 = tmp0_1.iterator_jk1svi_k$();
      while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
        var element_1 = _iterator__ex2g4s_1.next_20eer_k$();
        if (element_1.leader_1 == null) {
          destination.add_utx5q5_k$(element_1);
        }
      }

      var tmp$ret$17;
      $l$block_3: {
        // Inline function 'kotlin.collections.minByOrNull' call
        var iterator = destination.iterator_jk1svi_k$();
        if (!iterator.hasNext_bitz1p_k$()) {
          tmp$ret$17 = null;
          break $l$block_3;
        }
        var minElem = iterator.next_20eer_k$();
        if (!iterator.hasNext_bitz1p_k$()) {
          tmp$ret$17 = minElem;
          break $l$block_3;
        }
        var it_1 = minElem;
        var minValue = dist($this, it_1.x_1, it_1.y_1, pl.x_1, pl.y_1);
        do {
          var e = iterator.next_20eer_k$();
          var v = dist($this, e.x_1, e.y_1, pl.x_1, pl.y_1);
          if (compareTo(minValue, v) > 0) {
            minElem = e;
            minValue = v;
          }
        }
         while (iterator.hasNext_bitz1p_k$());
        tmp$ret$17 = minElem;
      }

      var tmp4_safe_receiver = tmp$ret$17;
      var tmp_4;
      if (tmp4_safe_receiver == null) {
        tmp_4 = null;
      } else {
        // Inline function 'kotlin.let' call
        // Inline function 'kotlin.doubleArrayOf' call
        tmp_4 = new Float64Array([tmp4_safe_receiver.x_1, tmp4_safe_receiver.y_1, tmp4_safe_receiver.z_1]);
      }

      tmp_1 = tmp_4;
      break;
    case 'roof':
      // Inline function 'kotlin.collections.filter' call

      var tmp0_2 = $this.map_1.buildings_1;
      // Inline function 'kotlin.collections.filterTo' call

      var destination_0 = ArrayList_init_$Create$();
      var _iterator__ex2g4s_2 = tmp0_2.iterator_jk1svi_k$();
      while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
        var element_2 = _iterator__ex2g4s_2.next_20eer_k$();
        if (!(pl.lastRoof_1 === (element_2.id_1 + 1 | 0))) {
          destination_0.add_utx5q5_k$(element_2);
        }
      }

      var tmp$ret$26;
      $l$block_5: {
        // Inline function 'kotlin.collections.minByOrNull' call
        var iterator_0 = destination_0.iterator_jk1svi_k$();
        if (!iterator_0.hasNext_bitz1p_k$()) {
          tmp$ret$26 = null;
          break $l$block_5;
        }
        var minElem_0 = iterator_0.next_20eer_k$();
        if (!iterator_0.hasNext_bitz1p_k$()) {
          tmp$ret$26 = minElem_0;
          break $l$block_5;
        }
        var it_2 = minElem_0;
        var minValue_0 = dist($this, it_2.ladderX_1, it_2.y_1, pl.x_1, pl.y_1);
        do {
          var e_0 = iterator_0.next_20eer_k$();
          var v_0 = dist($this, e_0.ladderX_1, e_0.y_1, pl.x_1, pl.y_1);
          if (compareTo(minValue_0, v_0) > 0) {
            minElem_0 = e_0;
            minValue_0 = v_0;
          }
        }
         while (iterator_0.hasNext_bitz1p_k$());
        tmp$ret$26 = minElem_0;
      }

      var tmp5_safe_receiver = tmp$ret$26;
      var tmp_5;
      if (tmp5_safe_receiver == null) {
        tmp_5 = null;
      } else {
        // Inline function 'kotlin.let' call
        // Inline function 'kotlin.doubleArrayOf' call
        tmp_5 = new Float64Array([tmp5_safe_receiver.ladderX_1, tmp5_safe_receiver.y_1 - 40, tmp5_safe_receiver.h_1]);
      }

      tmp_1 = tmp_5;
      break;
    case 'chest':
      // Inline function 'kotlin.collections.filter' call

      var tmp0_3 = $this.map_1.chests_1;
      // Inline function 'kotlin.collections.filterTo' call

      var destination_1 = ArrayList_init_$Create$();
      var _iterator__ex2g4s_3 = tmp0_3.iterator_jk1svi_k$();
      while (_iterator__ex2g4s_3.hasNext_bitz1p_k$()) {
        var element_3 = _iterator__ex2g4s_3.next_20eer_k$();
        if ($this.chestReady_1[element_3.id_1] <= $this.clock_1) {
          destination_1.add_utx5q5_k$(element_3);
        }
      }

      var tmp$ret$35;
      $l$block_7: {
        // Inline function 'kotlin.collections.minByOrNull' call
        var iterator_1 = destination_1.iterator_jk1svi_k$();
        if (!iterator_1.hasNext_bitz1p_k$()) {
          tmp$ret$35 = null;
          break $l$block_7;
        }
        var minElem_1 = iterator_1.next_20eer_k$();
        if (!iterator_1.hasNext_bitz1p_k$()) {
          tmp$ret$35 = minElem_1;
          break $l$block_7;
        }
        var it_3 = minElem_1;
        var minValue_1 = dist($this, it_3.x_1, it_3.y_1, pl.x_1, pl.y_1) + it_3.z_1;
        do {
          var e_1 = iterator_1.next_20eer_k$();
          var v_1 = dist($this, e_1.x_1, e_1.y_1, pl.x_1, pl.y_1) + e_1.z_1;
          if (compareTo(minValue_1, v_1) > 0) {
            minElem_1 = e_1;
            minValue_1 = v_1;
          }
        }
         while (iterator_1.hasNext_bitz1p_k$());
        tmp$ret$35 = minElem_1;
      }

      var tmp6_safe_receiver = tmp$ret$35;
      var tmp_6;
      if (tmp6_safe_receiver == null) {
        tmp_6 = null;
      } else {
        // Inline function 'kotlin.let' call
        // Inline function 'kotlin.doubleArrayOf' call
        tmp_6 = new Float64Array([tmp6_safe_receiver.x_1, tmp6_safe_receiver.y_1, tmp6_safe_receiver.z_1]);
      }

      tmp_1 = tmp_6;
      break;
    default:
      tmp_1 = null;
      break;
  }
  return tmp_1;
}
function World$toast$lambda($kind, $text, $extra) {
  return function ($this$ev) {
    $this$ev.v_il49ys_k$('msg');
    $this$ev.v_il49ys_k$($kind);
    $this$ev.v_il49ys_k$($text);
    $this$ev.v_il49ys_k$($extra);
    return Unit_instance;
  };
}
function World$join$lambda($p) {
  return function ($this$ev) {
    $this$ev.v_il49ys_k$('join');
    $this$ev.v_il49ys_k$($p.id_1);
    $this$ev.v_il49ys_k$($p.name_1);
    return Unit_instance;
  };
}
function World$command$lambda($pl) {
  return function ($this$ev) {
    $this$ev.v_il49ys_k$('dash');
    $this$ev.v_il49ys_k$($pl.get_id_kntnx8_k$());
    return Unit_instance;
  };
}
function World$command$lambda_0($id) {
  return function ($this$ev) {
    $this$ev.v_il49ys_k$('trip');
    $this$ev.v_il49ys_k$($id);
    return Unit_instance;
  };
}
function World$tick$lambda(it) {
  return it.life_1 <= 0;
}
function World$tick$lambda_0(this$0) {
  return function (it) {
    var tmp;
    if (it.get_dead_woknfx_k$()) {
      tmp = true;
    } else {
      var tmp_0;
      if (!it.k_1.brain_1.equals(Brain_BOSS_getInstance())) {
        var tmp0 = this$0.players_1.get_values_ksazhn_k$();
        var tmp$ret$0;
        $l$block_0: {
          // Inline function 'kotlin.collections.none' call
          var tmp_1;
          if (isInterface(tmp0, Collection)) {
            tmp_1 = tmp0.isEmpty_y1axqb_k$();
          } else {
            tmp_1 = false;
          }
          if (tmp_1) {
            tmp$ret$0 = true;
            break $l$block_0;
          }
          var _iterator__ex2g4s = tmp0.iterator_jk1svi_k$();
          while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
            var element = _iterator__ex2g4s.next_20eer_k$();
            if (dist(this$0, element.x_1, element.y_1, it.x_1, it.y_1) < 2100) {
              tmp$ret$0 = false;
              break $l$block_0;
            }
          }
          tmp$ret$0 = true;
        }
        tmp_0 = tmp$ret$0;
      } else {
        tmp_0 = false;
      }
      tmp = tmp_0;
    }
    return tmp;
  };
}
function World$stepPlayer$lambda($pl, $helper) {
  return function ($this$ev) {
    $this$ev.v_il49ys_k$('revive');
    $this$ev.v_il49ys_k$($pl.get_id_kntnx8_k$());
    $this$ev.v_il49ys_k$($helper.get_id_kntnx8_k$());
    return Unit_instance;
  };
}
function World$stepPlayer$lambda_0($pl) {
  return function ($this$ev) {
    $this$ev.v_il49ys_k$('trip');
    $this$ev.v_il49ys_k$($pl.get_id_kntnx8_k$());
    return Unit_instance;
  };
}
function World$stepPlayer$lambda_1($pl) {
  return function ($this$ev) {
    $this$ev.v_il49ys_k$('coin');
    $this$ev.v_cw3zr9_k$(2);
    $this$ev.v_cw3zr9_k$($pl.x_1);
    $this$ev.v_cw3zr9_k$($pl.y_1);
    $this$ev.v_cw3zr9_k$($pl.z_1 + 120);
    return Unit_instance;
  };
}
function World$fight$lambda($pl, $w, $t, $aimZ) {
  return function ($this$ev) {
    $this$ev.v_il49ys_k$('atk');
    $this$ev.v_il49ys_k$($pl.get_id_kntnx8_k$());
    $this$ev.v_il49ys_k$($w.id_1);
    $this$ev.v_cw3zr9_k$($t._v.x_1);
    $this$ev.v_cw3zr9_k$($t._v.y_1);
    $this$ev.v_cw3zr9_k$($aimZ);
    return Unit_instance;
  };
}
function World$strike$lambda($e) {
  return function ($this$ev) {
    $this$ev.v_il49ys_k$('crack');
    $this$ev.v_cw3zr9_k$($e.x_1);
    $this$ev.v_cw3zr9_k$($e.y_1);
    $this$ev.v_cw3zr9_k$($e.z_1 + $e.get_height_e7t92o_k$());
    return Unit_instance;
  };
}
function World$strike$lambda_0($e, $o) {
  return function ($this$ev) {
    $this$ev.v_il49ys_k$('zap');
    $this$ev.v_cw3zr9_k$($e.x_1);
    $this$ev.v_cw3zr9_k$($e.y_1);
    $this$ev.v_cw3zr9_k$($e.z_1 + 50);
    $this$ev.v_cw3zr9_k$($o.x_1);
    $this$ev.v_cw3zr9_k$($o.y_1);
    $this$ev.v_cw3zr9_k$($o.z_1 + 50);
    return Unit_instance;
  };
}
function World$strike$lambda_1($e, $d, $head, $crit, $block) {
  return function ($this$ev) {
    $this$ev.v_il49ys_k$('hit');
    $this$ev.v_cw3zr9_k$($e.id_1);
    $this$ev.v_cw3zr9_k$(coerceAtLeast(numberToInt($d._v), 1));
    $this$ev.v_cw3zr9_k$((($head ? 1 : 0) + ($crit ? 2 : 0) | 0) + ($block._v ? 8 : 0) | 0);
    $this$ev.v_cw3zr9_k$($e.x_1);
    $this$ev.v_cw3zr9_k$($e.y_1);
    $this$ev.v_cw3zr9_k$($e.z_1 + $e.get_height_e7t92o_k$());
    return Unit_instance;
  };
}
function World$kill$lambda($e, $pl) {
  return function ($this$ev) {
    $this$ev.v_il49ys_k$('die');
    $this$ev.v_cw3zr9_k$($e.id_1);
    $this$ev.v_il49ys_k$($e.k_1.id_1);
    $this$ev.v_cw3zr9_k$($e.x_1);
    $this$ev.v_cw3zr9_k$($e.y_1);
    $this$ev.v_cw3zr9_k$($e.z_1);
    $this$ev.v_il49ys_k$($pl.get_id_kntnx8_k$());
    $this$ev.v_cw3zr9_k$($e.size_1);
    return Unit_instance;
  };
}
function World$levelUp$lambda($o) {
  return function ($this$ev) {
    $this$ev.v_il49ys_k$('level');
    $this$ev.v_il49ys_k$($o.get_id_kntnx8_k$());
    $this$ev.v_cw3zr9_k$($o.p_1.get_level_ium7h7_k$());
    return Unit_instance;
  };
}
function World$fire$lambda($d) {
  return function ($this$ev) {
    $this$ev.v_il49ys_k$('mission');
    $this$ev.v_cw3zr9_k$($d.story_1 ? 1 : 0);
    $this$ev.v_il49ys_k$($d.mission_1.title_1);
    $this$ev.v_cw3zr9_k$($d.mission_1.coins_1);
    $this$ev.v_cw3zr9_k$($d.mission_1.xp_1);
    $this$ev.v_il49ys_k$($d.mission_1.npc_1);
    $this$ev.v_il49ys_k$($d.mission_1.outro_1);
    return Unit_instance;
  };
}
function World$chests$lambda($c, $ch) {
  return function ($this$ev) {
    $this$ev.v_il49ys_k$('chest');
    $this$ev.v_cw3zr9_k$($c._v);
    $this$ev.v_cw3zr9_k$($ch.x_1);
    $this$ev.v_cw3zr9_k$($ch.y_1);
    $this$ev.v_cw3zr9_k$($ch.z_1);
    return Unit_instance;
  };
}
function World$usePower$lambda($pl, $pw) {
  return function ($this$ev) {
    $this$ev.v_il49ys_k$('power');
    $this$ev.v_il49ys_k$($pl.get_id_kntnx8_k$());
    $this$ev.v_il49ys_k$($pw.id_1);
    $this$ev.v_cw3zr9_k$($pl.x_1);
    $this$ev.v_cw3zr9_k$($pl.y_1);
    $this$ev.v_cw3zr9_k$($pl.z_1);
    $this$ev.v_cw3zr9_k$($pl.ang_1);
    return Unit_instance;
  };
}
function World$usePower$lambda_0($it, $pl) {
  return function ($this$ev) {
    $this$ev.v_il49ys_k$('revive');
    $this$ev.v_il49ys_k$($it.get_id_kntnx8_k$());
    $this$ev.v_il49ys_k$($pl.get_id_kntnx8_k$());
    return Unit_instance;
  };
}
function World$damage$lambda($pl) {
  return function ($this$ev) {
    $this$ev.v_il49ys_k$('dodge');
    $this$ev.v_il49ys_k$($pl.get_id_kntnx8_k$());
    $this$ev.v_cw3zr9_k$($pl.x_1);
    $this$ev.v_cw3zr9_k$($pl.y_1);
    $this$ev.v_cw3zr9_k$($pl.z_1 + 120);
    return Unit_instance;
  };
}
function World$damage$lambda_0($pl, $amount) {
  return function ($this$ev) {
    $this$ev.v_il49ys_k$('ouch');
    $this$ev.v_il49ys_k$($pl.get_id_kntnx8_k$());
    $this$ev.v_cw3zr9_k$(numberToInt($amount));
    $this$ev.v_cw3zr9_k$($pl.x_1);
    $this$ev.v_cw3zr9_k$($pl.y_1);
    $this$ev.v_cw3zr9_k$($pl.z_1 + 110);
    return Unit_instance;
  };
}
function World$damage$lambda_1($pl) {
  return function ($this$ev) {
    $this$ev.v_il49ys_k$('down');
    $this$ev.v_il49ys_k$($pl.get_id_kntnx8_k$());
    return Unit_instance;
  };
}
function World$stepEnemy$lambda($e) {
  return function ($this$ev) {
    $this$ev.v_il49ys_k$('hit');
    $this$ev.v_cw3zr9_k$($e.id_1);
    $this$ev.v_cw3zr9_k$(coerceAtLeast(numberToInt($e.burnDmg_1 / 2), 1));
    $this$ev.v_cw3zr9_k$(4);
    $this$ev.v_cw3zr9_k$($e.x_1);
    $this$ev.v_cw3zr9_k$($e.y_1);
    $this$ev.v_cw3zr9_k$($e.z_1 + $e.get_height_e7t92o_k$());
    return Unit_instance;
  };
}
function World$wind$lambda($e) {
  return function ($this$ev) {
    $this$ev.v_il49ys_k$('wind');
    $this$ev.v_cw3zr9_k$($e.id_1);
    return Unit_instance;
  };
}
function World$unleash$lambda($e) {
  return function ($this$ev) {
    $this$ev.v_il49ys_k$('boom');
    $this$ev.v_cw3zr9_k$($e.x_1);
    $this$ev.v_cw3zr9_k$($e.y_1);
    $this$ev.v_cw3zr9_k$($e.z_1 + 40);
    $this$ev.v_cw3zr9_k$(150);
    $this$ev.v_il49ys_k$('fire');
    return Unit_instance;
  };
}
function World$unleash$lambda_0($e) {
  return function ($this$ev) {
    $this$ev.v_il49ys_k$('die');
    $this$ev.v_cw3zr9_k$($e.id_1);
    $this$ev.v_il49ys_k$($e.k_1.id_1);
    $this$ev.v_cw3zr9_k$($e.x_1);
    $this$ev.v_cw3zr9_k$($e.y_1);
    $this$ev.v_cw3zr9_k$($e.z_1);
    $this$ev.v_il49ys_k$('');
    $this$ev.v_cw3zr9_k$(1);
    return Unit_instance;
  };
}
function World$unleash$lambda_1($gx, $gy, $tz, $time) {
  return function ($this$ev) {
    $this$ev.v_il49ys_k$('aim');
    $this$ev.v_cw3zr9_k$($gx);
    $this$ev.v_cw3zr9_k$($gy);
    $this$ev.v_cw3zr9_k$($tz);
    $this$ev.v_cw3zr9_k$(95);
    $this$ev.v_cw3zr9_k$($time);
    return Unit_instance;
  };
}
function World$unleash$lambda_2($e) {
  return function ($this$ev) {
    $this$ev.v_il49ys_k$('bite');
    $this$ev.v_cw3zr9_k$($e.id_1);
    return Unit_instance;
  };
}
function World$stepShots$lambda($s) {
  return function ($this$ev) {
    $this$ev.v_il49ys_k$('boom');
    $this$ev.v_cw3zr9_k$($s.x_1);
    $this$ev.v_cw3zr9_k$($s.y_1);
    $this$ev.v_cw3zr9_k$($s.z_1);
    $this$ev.v_cw3zr9_k$($s.aoe_1);
    // Inline function 'kotlin.text.lowercase' call
    // Inline function 'kotlin.js.asDynamic' call
    var tmp$ret$0 = $s.fx_1.name_1.toLowerCase();
    $this$ev.v_il49ys_k$(tmp$ret$0);
    return Unit_instance;
  };
}
function World$stepShots$lambda_0(it) {
  return it.life_1 <= 0 && !(it.kind_1 === 'boom' && !it.back_1);
}
function World$stepZones$lambda(it) {
  return it.life_1 <= 0;
}
function World$stepPickups$lambda(it) {
  return it.life_1 <= 0;
}
function World$collect$lambda($kind, $arg, $c) {
  return function ($this$ev) {
    $this$ev.v_il49ys_k$('got');
    $this$ev.v_il49ys_k$($kind);
    $this$ev.v_il49ys_k$($arg);
    $this$ev.v_cw3zr9_k$($c.x_1);
    $this$ev.v_cw3zr9_k$($c.y_1);
    $this$ev.v_cw3zr9_k$($c.z_1);
    return Unit_instance;
  };
}
function World$stepSurvivors$lambda($s, $near) {
  return function ($this$ev) {
    $this$ev.v_il49ys_k$('follow');
    $this$ev.v_cw3zr9_k$($s.id_1);
    $this$ev.v_il49ys_k$($near.get_id_kntnx8_k$());
    return Unit_instance;
  };
}
function World$stepSurvivors$lambda_0($s) {
  return function ($this$ev) {
    $this$ev.v_il49ys_k$('saved');
    $this$ev.v_cw3zr9_k$($s.id_1);
    $this$ev.v_cw3zr9_k$($s.x_1);
    $this$ev.v_cw3zr9_k$($s.y_1);
    $this$ev.v_cw3zr9_k$($s.z_1);
    return Unit_instance;
  };
}
function World$stepSurvivors$lambda_1(it) {
  return it.leader_1 === '!';
}
function World$director$lambda(this$0) {
  return function (it) {
    var tmp;
    if (it.leader_1 == null) {
      var tmp0 = this$0.players_1.get_values_ksazhn_k$();
      var tmp$ret$0;
      $l$block_0: {
        // Inline function 'kotlin.collections.none' call
        var tmp_0;
        if (isInterface(tmp0, Collection)) {
          tmp_0 = tmp0.isEmpty_y1axqb_k$();
        } else {
          tmp_0 = false;
        }
        if (tmp_0) {
          tmp$ret$0 = true;
          break $l$block_0;
        }
        var _iterator__ex2g4s = tmp0.iterator_jk1svi_k$();
        while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
          var element = _iterator__ex2g4s.next_20eer_k$();
          if (dist(this$0, element.x_1, element.y_1, it.x_1, it.y_1) < 5500) {
            tmp$ret$0 = false;
            break $l$block_0;
          }
        }
        tmp$ret$0 = true;
      }
      tmp = tmp$ret$0;
    } else {
      tmp = false;
    }
    return tmp;
  };
}
function snapshot$see($me, x, y) {
  var tmp;
  // Inline function 'kotlin.math.abs' call
  var x_0 = x - $me.x_1;
  if (Math.abs(x_0) < 1250.0) {
    // Inline function 'kotlin.math.abs' call
    var x_1 = y - $me.y_1;
    tmp = Math.abs(x_1) < 1500.0;
  } else {
    tmp = false;
  }
  return tmp;
}
function World$snapshot$lambda$lambda$lambda($me) {
  return function ($this$list) {
    $this$list.v_cw3zr9_k$($me.powerCd_1[0]);
    $this$list.v_cw3zr9_k$($me.powerCd_1[1]);
    return Unit_instance;
  };
}
function World$snapshot$lambda$lambda$lambda_0($g) {
  return function ($this$list) {
    $this$list.v_cw3zr9_k$($g[0]);
    $this$list.v_cw3zr9_k$($g[1]);
    $this$list.v_cw3zr9_k$($g[2]);
    return Unit_instance;
  };
}
function World$snapshot$lambda$lambda($me, this$0) {
  return function ($this$obj) {
    $this$obj.s_phix99_k$('id', $me.get_id_kntnx8_k$());
    $this$obj.n_vexftd_k$('hp', $me.hp_1);
    $this$obj.n_vexftd_k$('max', $me.p_1.maxHp_1pq170_k$());
    // Inline function 'kotlin.math.max' call
    var b = $me.dashCd_1;
    var tmp$ret$0 = Math.max(0.0, b);
    $this$obj.n_vexftd_k$('dash', tmp$ret$0);
    $this$obj.n_vexftd_k$('combo', $me.combo_1);
    // Inline function 'kotlin.math.max' call
    var b_0 = $me.comboT_1;
    var tmp$ret$1 = Math.max(0.0, b_0);
    $this$obj.n_vexftd_k$('comboT', tmp$ret$1 / 4.5);
    $this$obj.n_vexftd_k$('tense', this$0.tension_swwbts_k$($me));
    $this$obj.key_2cdf3v_k$('pw');
    $this$obj.list_w2plax_k$(World$snapshot$lambda$lambda$lambda($me));
    $this$obj.n_vexftd_k$('target', $me.target_1);
    $this$obj.n_vexftd_k$('down', $me.get_alive_iooomc_k$() ? -1.0 : $me.downT_1);
    $this$obj.n_vexftd_k$('revive', $me.reviveT_1 / 1.6);
    $this$obj.n_vexftd_k$('chest', $me.chest_1 >= 0 ? $me.chestT_1 / 0.55 : 0.0);
    var g = guide(this$0, $me);
    var tmp;
    if (!(g == null)) {
      $this$obj.key_2cdf3v_k$('goal');
      $this$obj.list_w2plax_k$(World$snapshot$lambda$lambda$lambda_0(g));
      tmp = Unit_instance;
    }
    return Unit_instance;
  };
}
function World$snapshot$lambda$lambda_0($this$arr, p) {
  $this$arr.list_w2plax_k$(World$snapshot$lambda$lambda$lambda_1(p));
  return Unit_instance;
}
function World$snapshot$lambda$lambda$lambda_1($p) {
  return function ($this$list) {
    $this$list.v_il49ys_k$($p.get_id_kntnx8_k$());
    $this$list.v_il49ys_k$($p.p_1.name_1);
    $this$list.v_cw3zr9_k$($p.x_1);
    $this$list.v_cw3zr9_k$($p.y_1);
    $this$list.v_cw3zr9_k$($p.z_1);
    $this$list.v_cw3zr9_k$($p.ang_1);
    $this$list.v_cw3zr9_k$(!$p.get_alive_iooomc_k$() ? 5 : $p.dashT_1 > 0 ? 4 : $p.climbing_1 ? 2 : $p.falling_1 ? 3 : $p.moving_1 ? 1 : 0);
    $this$list.v_cw3zr9_k$($p.hp_1 / $p.p_1.maxHp_1pq170_k$());
    $this$list.v_cw3zr9_k$($p.p_1.get_level_ium7h7_k$());
    $this$list.v_il49ys_k$($p.p_1.weapon_d3fhlw_k$().id_1);
    $this$list.v_il49ys_k$($p.p_1.lookString_5h93m8_k$());
    $this$list.v_cw3zr9_k$($p.attacks_1);
    $this$list.v_cw3zr9_k$((($p.bubble_1 > 0 ? 1 : 0) + ($p.turbo_1 > 0 ? 2 : 0) | 0) + ($p.hurtT_1 > 0 ? 4 : 0) | 0);
    $this$list.v_cw3zr9_k$($p.emoteT_1 > 0 ? $p.emote_1 : 0);
    return Unit_instance;
  };
}
function World$snapshot$lambda$lambda_1($this$arr, e) {
  $this$arr.list_w2plax_k$(World$snapshot$lambda$lambda$lambda_2(e));
  return Unit_instance;
}
function World$snapshot$lambda$lambda$lambda_2($e) {
  return function ($this$list) {
    $this$list.v_cw3zr9_k$($e.id_1);
    $this$list.v_il49ys_k$($e.k_1.id_1);
    $this$list.v_cw3zr9_k$($e.x_1);
    $this$list.v_cw3zr9_k$($e.y_1);
    $this$list.v_cw3zr9_k$($e.z_1);
    $this$list.v_cw3zr9_k$($e.ang_1);
    $this$list.v_cw3zr9_k$($e.climbing_1 ? 4 : $e.frozen_1 > 0 && !($e.state_1 === 2) ? 3 : $e.state_1);
    // Inline function 'kotlin.math.max' call
    var b = $e.hp_1 / $e.maxHp_1;
    var tmp$ret$0 = Math.max(0.0, b);
    $this$list.v_cw3zr9_k$(tmp$ret$0);
    $this$list.v_cw3zr9_k$($e.lvl_1);
    $this$list.v_cw3zr9_k$($e.skin_1);
    $this$list.v_cw3zr9_k$(((($e.hurt_1 > 0 ? 1 : 0) + ($e.burn_1 > 0 ? 2 : 0) | 0) + ($e.walking_1 && $e.frozen_1 <= 0 && !($e.state_1 === 1) ? 4 : 0) | 0) + ($e.armor_1 > 0 ? 8 : 0) | 0);
    $this$list.v_cw3zr9_k$($e.mod_1);
    return Unit_instance;
  };
}
function World$snapshot$lambda$lambda_2($this$arr, it) {
  $this$arr.list_w2plax_k$(World$snapshot$lambda$lambda$lambda_3(it));
  return Unit_instance;
}
function World$snapshot$lambda$lambda$lambda_3($it) {
  return function ($this$list) {
    $this$list.v_cw3zr9_k$($it.id_1);
    $this$list.v_il49ys_k$($it.kind_1);
    $this$list.v_il49ys_k$($it.weapon_1);
    $this$list.v_cw3zr9_k$($it.x_1);
    $this$list.v_cw3zr9_k$($it.y_1);
    $this$list.v_cw3zr9_k$($it.z_1);
    return Unit_instance;
  };
}
function World$snapshot$lambda$lambda_3($this$arr, it) {
  $this$arr.list_w2plax_k$(World$snapshot$lambda$lambda$lambda_4(it));
  return Unit_instance;
}
function World$snapshot$lambda$lambda$lambda_4($it) {
  return function ($this$list) {
    $this$list.v_cw3zr9_k$($it.id_1);
    $this$list.v_il49ys_k$($it.kind_1);
    $this$list.v_cw3zr9_k$($it.x_1);
    $this$list.v_cw3zr9_k$($it.y_1);
    $this$list.v_cw3zr9_k$($it.z_1);
    return Unit_instance;
  };
}
function World$snapshot$lambda$lambda_4($this$arr, it) {
  $this$arr.list_w2plax_k$(World$snapshot$lambda$lambda$lambda_5(it));
  return Unit_instance;
}
function World$snapshot$lambda$lambda$lambda_5($it) {
  return function ($this$list) {
    $this$list.v_cw3zr9_k$($it.id_1);
    $this$list.v_cw3zr9_k$($it.skin_1);
    $this$list.v_cw3zr9_k$($it.x_1);
    $this$list.v_cw3zr9_k$($it.y_1);
    $this$list.v_cw3zr9_k$($it.z_1);
    var tmp0_elvis_lhs = $it.leader_1;
    $this$list.v_il49ys_k$(tmp0_elvis_lhs == null ? '' : tmp0_elvis_lhs);
    return Unit_instance;
  };
}
function World$snapshot$lambda$lambda_5($this$arr, it) {
  $this$arr.list_w2plax_k$(World$snapshot$lambda$lambda$lambda_6(it));
  return Unit_instance;
}
function World$snapshot$lambda$lambda$lambda_6($it) {
  return function ($this$list) {
    $this$list.v_cw3zr9_k$($it.x_1);
    $this$list.v_cw3zr9_k$($it.y_1);
    $this$list.v_cw3zr9_k$($it.z_1);
    $this$list.v_cw3zr9_k$($it.r_1);
    return Unit_instance;
  };
}
function World$snapshot$lambda$lambda_6($this$arr, it) {
  $this$arr.list_w2plax_k$(World$snapshot$lambda$lambda$lambda_7(it));
  return Unit_instance;
}
function World$snapshot$lambda$lambda$lambda_7($it) {
  return function ($this$list) {
    $this$list.v_cw3zr9_k$($it.x_1);
    $this$list.v_cw3zr9_k$($it.y_1);
    $this$list.v_cw3zr9_k$($it.z_1);
    return Unit_instance;
  };
}
function World$snapshot$lambda$lambda_7($this$arr, it) {
  $this$arr.v_cw3zr9_k$(it.id_1);
  return Unit_instance;
}
function World$snapshot$lambda$lambda_8($this$arr, it) {
  $this$arr.list_w2plax_k$(World$snapshot$lambda$lambda$lambda_8(it));
  return Unit_instance;
}
function World$snapshot$lambda$lambda$lambda_8($it) {
  return function ($this$list) {
    $this$list.v_cw3zr9_k$($it.x_1);
    $this$list.v_cw3zr9_k$($it.y_1);
    $this$list.v_il49ys_k$($it.k_1.id_1);
    return Unit_instance;
  };
}
function World$snapshot$lambda$lambda_9($this$arr, e) {
  $this$arr.list_w2plax_k$(World$snapshot$lambda$lambda$lambda_9(e));
  return Unit_instance;
}
function World$snapshot$lambda$lambda$lambda_9($e) {
  return function ($this$list) {
    $e.write_1($this$list);
    return Unit_instance;
  };
}
function World$snapshot$lambda(this$0, $me, $withProfile) {
  return function ($this$json) {
    $this$json.n_vexftd_k$('t', this$0.clock_1);
    $this$json.n_vexftd_k$('now', this$0.now_1);
    $this$json.key_2cdf3v_k$('me');
    $this$json.obj_rq38ps_k$(World$snapshot$lambda$lambda($me, this$0));
    var tmp = this$0.players_1.get_values_ksazhn_k$();
    $this$json.arr_ykja2b_k$('P', tmp, World$snapshot$lambda$lambda_0);
    // Inline function 'kotlin.collections.filter' call
    var tmp0 = this$0.enemies_1;
    // Inline function 'kotlin.collections.filterTo' call
    var destination = ArrayList_init_$Create$();
    var _iterator__ex2g4s = tmp0.iterator_jk1svi_k$();
    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
      var element = _iterator__ex2g4s.next_20eer_k$();
      if (!element.get_dead_woknfx_k$() && snapshot$see($me, element.x_1, element.y_1)) {
        destination.add_utx5q5_k$(element);
      }
    }
    var tmp_0 = destination;
    $this$json.arr_ykja2b_k$('E', tmp_0, World$snapshot$lambda$lambda_1);
    // Inline function 'kotlin.collections.filter' call
    var tmp0_0 = this$0.shots_1;
    // Inline function 'kotlin.collections.filterTo' call
    var destination_0 = ArrayList_init_$Create$();
    var _iterator__ex2g4s_0 = tmp0_0.iterator_jk1svi_k$();
    while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
      var element_0 = _iterator__ex2g4s_0.next_20eer_k$();
      if (snapshot$see($me, element_0.x_1, element_0.y_1)) {
        destination_0.add_utx5q5_k$(element_0);
      }
    }
    var tmp_1 = destination_0;
    $this$json.arr_ykja2b_k$('B', tmp_1, World$snapshot$lambda$lambda_2);
    // Inline function 'kotlin.collections.filter' call
    var tmp0_1 = this$0.pickups_1;
    // Inline function 'kotlin.collections.filterTo' call
    var destination_1 = ArrayList_init_$Create$();
    var _iterator__ex2g4s_1 = tmp0_1.iterator_jk1svi_k$();
    while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
      var element_1 = _iterator__ex2g4s_1.next_20eer_k$();
      if (snapshot$see($me, element_1.x_1, element_1.y_1)) {
        destination_1.add_utx5q5_k$(element_1);
      }
    }
    var tmp_2 = destination_1;
    $this$json.arr_ykja2b_k$('K', tmp_2, World$snapshot$lambda$lambda_3);
    $this$json.arr_ykja2b_k$('S', this$0.survivors_1, World$snapshot$lambda$lambda_4);
    // Inline function 'kotlin.collections.filter' call
    var tmp0_2 = this$0.zones_1;
    // Inline function 'kotlin.collections.filterTo' call
    var destination_2 = ArrayList_init_$Create$();
    var _iterator__ex2g4s_2 = tmp0_2.iterator_jk1svi_k$();
    while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
      var element_2 = _iterator__ex2g4s_2.next_20eer_k$();
      if (snapshot$see($me, element_2.x_1, element_2.y_1)) {
        destination_2.add_utx5q5_k$(element_2);
      }
    }
    var tmp_3 = destination_2;
    $this$json.arr_ykja2b_k$('Z', tmp_3, World$snapshot$lambda$lambda_5);
    // Inline function 'kotlin.collections.filter' call
    var tmp0_3 = this$0.decoys_1;
    // Inline function 'kotlin.collections.filterTo' call
    var destination_3 = ArrayList_init_$Create$();
    var _iterator__ex2g4s_3 = tmp0_3.iterator_jk1svi_k$();
    while (_iterator__ex2g4s_3.hasNext_bitz1p_k$()) {
      var element_3 = _iterator__ex2g4s_3.next_20eer_k$();
      if (snapshot$see($me, element_3.x_1, element_3.y_1)) {
        destination_3.add_utx5q5_k$(element_3);
      }
    }
    var tmp_4 = destination_3;
    $this$json.arr_ykja2b_k$('D', tmp_4, World$snapshot$lambda$lambda_6);
    // Inline function 'kotlin.collections.filter' call
    var tmp0_4 = this$0.map_1.chests_1;
    // Inline function 'kotlin.collections.filterTo' call
    var destination_4 = ArrayList_init_$Create$();
    var _iterator__ex2g4s_4 = tmp0_4.iterator_jk1svi_k$();
    while (_iterator__ex2g4s_4.hasNext_bitz1p_k$()) {
      var element_4 = _iterator__ex2g4s_4.next_20eer_k$();
      if (snapshot$see($me, element_4.x_1, element_4.y_1) && this$0.chestReady_1[element_4.id_1] > this$0.clock_1) {
        destination_4.add_utx5q5_k$(element_4);
      }
    }
    var tmp_5 = destination_4;
    $this$json.arr_ykja2b_k$('O', tmp_5, World$snapshot$lambda$lambda_7);
    // Inline function 'kotlin.collections.filter' call
    var tmp0_5 = this$0.enemies_1;
    // Inline function 'kotlin.collections.filterTo' call
    var destination_5 = ArrayList_init_$Create$();
    var _iterator__ex2g4s_5 = tmp0_5.iterator_jk1svi_k$();
    while (_iterator__ex2g4s_5.hasNext_bitz1p_k$()) {
      var element_5 = _iterator__ex2g4s_5.next_20eer_k$();
      if (!element_5.get_dead_woknfx_k$() && element_5.k_1.brain_1.equals(Brain_BOSS_getInstance())) {
        destination_5.add_utx5q5_k$(element_5);
      }
    }
    var tmp_6 = destination_5;
    $this$json.arr_ykja2b_k$('X', tmp_6, World$snapshot$lambda$lambda_8);
    // Inline function 'kotlin.collections.filter' call
    var tmp0_6 = this$0.events_1;
    // Inline function 'kotlin.collections.filterTo' call
    var destination_6 = ArrayList_init_$Create$();
    var _iterator__ex2g4s_6 = tmp0_6.iterator_jk1svi_k$();
    while (_iterator__ex2g4s_6.hasNext_bitz1p_k$()) {
      var element_6 = _iterator__ex2g4s_6.next_20eer_k$();
      if (element_6.to_1 == null && snapshot$see($me, element_6.x_1, element_6.y_1) || element_6.to_1 === $me.get_id_kntnx8_k$()) {
        destination_6.add_utx5q5_k$(element_6);
      }
    }
    var tmp_7 = destination_6;
    $this$json.arr_ykja2b_k$('ev', tmp_7, World$snapshot$lambda$lambda_9);
    var tmp_8;
    if ($withProfile) {
      $this$json.key_2cdf3v_k$('profile');
      $this$json.raw_h13x4y_k$($me.p_1.toJson_edh1bx_k$());
      tmp_8 = Unit_instance;
    }
    return Unit_instance;
  };
}
function World(now, seed) {
  seed = seed === VOID ? 1 : seed;
  this.now_1 = now;
  this.map_1 = City_getInstance().get_map_18j0ul_k$();
  this.r_1 = Random_0(seed);
  this.players_1 = LinkedHashMap_init_$Create$();
  this.enemies_1 = ArrayList_init_$Create$();
  this.shots_1 = ArrayList_init_$Create$();
  this.pickups_1 = ArrayList_init_$Create$();
  this.survivors_1 = ArrayList_init_$Create$();
  this.decoys_1 = ArrayList_init_$Create$();
  this.zones_1 = ArrayList_init_$Create$();
  this.chestReady_1 = new Float64Array(this.map_1.chests_1.get_size_woubt6_k$());
  this.ids_1 = 1;
  this.clock_1 = 0.0;
  this.spawnT_1 = 0.0;
  this.bossT_1 = 420.0;
  this.hordeT_1 = 240.0;
  this.horde_1 = null;
  this.outbox_1 = ArrayList_init_$Create$();
  this.events_1 = ArrayList_init_$Create$();
}
protoOf(World).join_c5b838_k$ = function (p) {
  if (this.players_1.containsKey_aw81wo_k$(p.id_1))
    return true;
  if (this.players_1.get_size_woubt6_k$() >= 4)
    return false;
  var base = this.map_1.bases_1.get_c1px32_k$(coerceIn_1(convertToInt(p.get_6bo4tg_k$('lastBase')), 0, this.map_1.bases_1.get_size_woubt6_k$() - 1 | 0));
  var pl = new Player(p, base.x_1 + this.r_1.nextInt_ak696k_k$(-90, 110), base.y_1 + this.r_1.nextInt_ak696k_k$(60, 170));
  var tmp0 = this.players_1;
  // Inline function 'kotlin.collections.set' call
  var key = p.id_1;
  tmp0.put_4fpzoq_k$(key, pl);
  var tmp = pl.x_1;
  var tmp_0 = pl.y_1;
  ev(this, tmp, tmp_0, VOID, World$join$lambda(p));
  return true;
};
protoOf(World).command_vo49vf_k$ = function (id, cmd) {
  var tmp0_elvis_lhs = this.players_1.get_wei43m_k$(id);
  var tmp;
  if (tmp0_elvis_lhs == null) {
    return Unit_instance;
  } else {
    tmp = tmp0_elvis_lhs;
  }
  var pl = tmp;
  if (cmd.length > 64)
    return Unit_instance;
  var a = split(cmd, charArrayOf([_Char___init__impl__6a9atx(58)]));
  if (a.get_c1px32_k$(0) === 'emo') {
    var tmp_0 = pl;
    var tmp1_safe_receiver = getOrNull(a, 1);
    var tmp2_elvis_lhs = tmp1_safe_receiver == null ? null : toIntOrNull(tmp1_safe_receiver);
    var tmp_1;
    if (tmp2_elvis_lhs == null) {
      return Unit_instance;
    } else {
      tmp_1 = tmp2_elvis_lhs;
    }
    tmp_0.emote_1 = coerceIn_1(tmp_1, 1, 8);
    pl.emoteT_1 = 2.6;
    return Unit_instance;
  }
  if (!pl.get_alive_iooomc_k$())
    return Unit_instance;
  switch (a.get_c1px32_k$(0)) {
    case 'mv':
      var tmp4_elvis_lhs = num(this, a, 1);
      var tmp_2;
      if (tmp4_elvis_lhs == null) {
        return Unit_instance;
      } else {
        tmp_2 = tmp4_elvis_lhs;
      }

      var x = tmp_2;
      var tmp5_elvis_lhs = num(this, a, 2);
      var tmp_3;
      if (tmp5_elvis_lhs == null) {
        return Unit_instance;
      } else {
        tmp_3 = tmp5_elvis_lhs;
      }

      var y = tmp_3;
      var tmp6_elvis_lhs = num(this, a, 3);
      var z = tmp6_elvis_lhs == null ? 0.0 : tmp6_elvis_lhs;
      pl.target_1 = 0;
      goTo(this, pl, coerceIn(x, 60.0, this.map_1.width_1 - 60), coerceIn(y, 60.0, this.map_1.height_1 - 60), z);
      break;
    case 'atk':
      var tmp0 = this.enemies_1;
      var tmp$ret$0;
      $l$block: {
        // Inline function 'kotlin.collections.firstOrNull' call
        var _iterator__ex2g4s = tmp0.iterator_jk1svi_k$();
        while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
          var element = _iterator__ex2g4s.next_20eer_k$();
          var tmp0_safe_receiver = getOrNull(a, 1);
          if (element.id_1 === (tmp0_safe_receiver == null ? null : toIntOrNull(tmp0_safe_receiver))) {
            tmp$ret$0 = element;
            break $l$block;
          }
        }
        tmp$ret$0 = null;
      }

      var tmp7_elvis_lhs = tmp$ret$0;
      var tmp_4;
      if (tmp7_elvis_lhs == null) {
        return Unit_instance;
      } else {
        tmp_4 = tmp7_elvis_lhs;
      }

      var e = tmp_4;
      if (pl.target_1 === e.id_1) {
        pl.cd_1 = pl.cd_1 - 0.07;
      }

      pl.target_1 = e.id_1;
      pl.aimHead_1 = getOrNull(a, 2) === '1';
      break;
    case 'dash':
      if (pl.dashCd_1 <= 0 && !pl.climbing_1 && !pl.falling_1) {
        var tmp8_elvis_lhs = num(this, a, 1);
        var tmp_5;
        if (tmp8_elvis_lhs == null) {
          return Unit_instance;
        } else {
          tmp_5 = tmp8_elvis_lhs;
        }
        var dx = tmp_5;
        var tmp9_elvis_lhs = num(this, a, 2);
        var dy = tmp9_elvis_lhs == null ? 0.0 : tmp9_elvis_lhs;
        // Inline function 'kotlin.math.abs' call
        var tmp_6 = Math.abs(dx);
        // Inline function 'kotlin.math.abs' call
        if (tmp_6 + Math.abs(dy) < 0.01)
          return Unit_instance;
        var tmp_7 = pl;
        // Inline function 'kotlin.math.atan2' call
        tmp_7.dashA_1 = Math.atan2(dy, dx);
        pl.ang_1 = pl.dashA_1;
        pl.dashT_1 = 0.24;
        pl.dashCd_1 = 1.1;
        pl.dodged_1 = false;
        pl.path_1 = emptyList();
        pl.moving_1 = false;
        var tmp_8 = pl.x_1;
        var tmp_9 = pl.y_1;
        ev(this, tmp_8, tmp_9, VOID, World$command$lambda(pl));
      }

      break;
    case 'pw':
      usePower(this, pl, getOrNull(a, 1) === '1' ? 1 : 0);
      break;
    case 'trip':
      var tmp10_safe_receiver = getOrNull(a, 1);
      var tmp11_elvis_lhs = tmp10_safe_receiver == null ? null : toIntOrNull(tmp10_safe_receiver);
      var tmp_10;
      if (tmp11_elvis_lhs == null) {
        return Unit_instance;
      } else {
        tmp_10 = tmp11_elvis_lhs;
      }

      var tmp12_elvis_lhs = getOrNull(this.map_1.bases_1, tmp_10);
      var tmp_11;
      if (tmp12_elvis_lhs == null) {
        return Unit_instance;
      } else {
        tmp_11 = tmp12_elvis_lhs;
      }

      var b = tmp_11;
      if (equalsLong(pl.p_1.get_6bo4tg_k$('base:' + b.id_1), new Long(0, 0)))
        return toast(this, id, 'no', 'Chegue l\xE1 a p\xE9 primeiro');
      var tmp0_0 = this.enemies_1;
      var tmp$ret$5;
      $l$block_1: {
        // Inline function 'kotlin.collections.any' call
        var tmp_12;
        if (isInterface(tmp0_0, Collection)) {
          tmp_12 = tmp0_0.isEmpty_y1axqb_k$();
        } else {
          tmp_12 = false;
        }
        if (tmp_12) {
          tmp$ret$5 = false;
          break $l$block_1;
        }
        var _iterator__ex2g4s_0 = tmp0_0.iterator_jk1svi_k$();
        while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
          var element_0 = _iterator__ex2g4s_0.next_20eer_k$();
          if (!element_0.get_dead_woknfx_k$() && dist(this, element_0.x_1, element_0.y_1, pl.x_1, pl.y_1) < 420) {
            tmp$ret$5 = true;
            break $l$block_1;
          }
        }
        tmp$ret$5 = false;
      }

      if (tmp$ret$5)
        return toast(this, id, 'no', 'Tem inimigo por perto!');
      // Inline function 'kotlin.collections.forEach' call

      var _iterator__ex2g4s_1 = this.survivors_1.iterator_jk1svi_k$();
      while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
        var element_1 = _iterator__ex2g4s_1.next_20eer_k$();
        if (element_1.leader_1 === id) {
          element_1.x_1 = b.x_1;
          element_1.y_1 = b.y_1 + 120;
          element_1.z_1 = 0.0;
        }
      }

      teleport(this, pl, b);
      var tmp_13 = pl.x_1;
      var tmp_14 = pl.y_1;
      ev(this, tmp_13, tmp_14, VOID, World$command$lambda_0(id));
      break;
  }
};
protoOf(World).tick_zc79tj_k$ = function (dt, nowMs) {
  this.now_1 = nowMs;
  this.clock_1 = this.clock_1 + dt;
  var _iterator__ex2g4s = this.players_1.get_values_ksazhn_k$().iterator_jk1svi_k$();
  while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
    var pl = _iterator__ex2g4s.next_20eer_k$();
    stepPlayer(this, pl, dt);
  }
  var inductionVariable = 0;
  var last = this.enemies_1.get_size_woubt6_k$() - 1 | 0;
  if (inductionVariable <= last)
    do {
      var i = inductionVariable;
      inductionVariable = inductionVariable + 1 | 0;
      stepEnemy(this, this.enemies_1.get_c1px32_k$(i), dt);
    }
     while (inductionVariable <= last);
  separate(this);
  stepShots(this, dt);
  stepZones(this, dt);
  stepPickups(this, dt);
  stepSurvivors(this, dt);
  // Inline function 'kotlin.collections.forEach' call
  var _iterator__ex2g4s_0 = this.decoys_1.iterator_jk1svi_k$();
  while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
    var element = _iterator__ex2g4s_0.next_20eer_k$();
    element.life_1 = element.life_1 - dt;
  }
  removeAll(this.decoys_1, World$tick$lambda);
  removeAll(this.enemies_1, World$tick$lambda_0(this));
  director(this, dt);
};
protoOf(World).damage_5rvkzh_k$ = function (pl, amount) {
  if (!pl.get_alive_iooomc_k$() || pl.bubble_1 > 0)
    return false;
  if (pl.dashT_1 > 0) {
    if (!pl.dodged_1) {
      pl.dodged_1 = true;
      pl.p_1.add_hmlg0p_k$('stat:esquivas', new Long(1, 0));
      fire(this, pl, 'dodge', '', 1);
      var tmp = pl.x_1;
      var tmp_0 = pl.y_1;
      ev(this, tmp, tmp_0, VOID, World$damage$lambda(pl));
    }
    return false;
  }
  if (pl.hurtT_1 > 0)
    return false;
  pl.hp_1 = pl.hp_1 - amount;
  pl.hurtT_1 = 0.45;
  pl.calm_1 = 0.0;
  var tmp_1 = pl.x_1;
  var tmp_2 = pl.y_1;
  ev(this, tmp_1, tmp_2, VOID, World$damage$lambda_0(pl, amount));
  if (pl.hp_1 <= 0) {
    pl.hp_1 = 0.0;
    pl.downT_1 = 0.0;
    pl.reviveT_1 = 0.0;
    pl.moving_1 = false;
    pl.path_1 = emptyList();
    pl.combo_1 = 0;
    pl.target_1 = 0;
    if (pl.climbing_1 || pl.falling_1) {
      pl.climbing_1 = false;
      pl.falling_1 = false;
      pl.z_1 = this.map_1.heightOf_dgjj5y_k$(pl.level_1);
    }
    Missions_getInstance().fell_i00mx_k$(pl.p_1);
    pl.p_1.add_hmlg0p_k$('stat:quedas', new Long(1, 0));
    var tmp_3 = pl.x_1;
    var tmp_4 = pl.y_1;
    ev(this, tmp_3, tmp_4, VOID, World$damage$lambda_1(pl));
  }
  return true;
};
protoOf(World).spawn_cy2plr_k$ = function (kind, lvl, x, y, level, hordeId, mod) {
  var k = getValue(Catalog_getInstance().enemyById_1, kind);
  var q = level === 0 ? this.map_1.free_f09nf8_k$(x, y) : this.map_1.clampRoof_5givqv_k$(level, x, y);
  var e = new Enemy(next(this), k, coerceAtLeast(lvl, 1), q[0], q[1], level, this.r_1.nextInt_kn2qxo_k$(k.skins_1), mod);
  e.z_1 = this.map_1.heightOf_dgjj5y_k$(level);
  e.hordeId_1 = hordeId;
  // Inline function 'kotlin.collections.plusAssign' call
  this.enemies_1.add_utx5q5_k$(e);
  return e;
};
protoOf(World).spawn$default_n5ne1x_k$ = function (kind, lvl, x, y, level, hordeId, mod, $super) {
  level = level === VOID ? 0 : level;
  hordeId = hordeId === VOID ? 0 : hordeId;
  mod = mod === VOID ? 0 : mod;
  return $super === VOID ? this.spawn_cy2plr_k$(kind, lvl, x, y, level, hordeId, mod) : $super.spawn_cy2plr_k$.call(this, kind, lvl, x, y, level, hordeId, mod);
};
protoOf(World).levelAt_7dzkyf_k$ = function (x, y) {
  // Inline function 'kotlin.collections.filter' call
  var tmp0 = this.players_1.get_values_ksazhn_k$();
  // Inline function 'kotlin.collections.filterTo' call
  var destination = ArrayList_init_$Create$();
  var _iterator__ex2g4s = tmp0.iterator_jk1svi_k$();
  while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
    var element = _iterator__ex2g4s.next_20eer_k$();
    if (dist(this, element.x_1, element.y_1, x, y) < 3000) {
      destination.add_utx5q5_k$(element);
    }
  }
  var near = destination;
  var tmp;
  if (near.isEmpty_y1axqb_k$()) {
    tmp = 1;
  } else {
    // Inline function 'kotlin.collections.sumOf' call
    var sum = 0;
    var _iterator__ex2g4s_0 = near.iterator_jk1svi_k$();
    while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
      var element_0 = _iterator__ex2g4s_0.next_20eer_k$();
      var tmp_0 = sum;
      sum = tmp_0 + element_0.p_1.get_level_ium7h7_k$() | 0;
    }
    tmp = sum / near.get_size_woubt6_k$() | 0;
  }
  var base = tmp;
  var tmp_1;
  if (near.isEmpty_y1axqb_k$()) {
    tmp_1 = 0;
  } else {
    // Inline function 'kotlin.collections.maxOf' call
    var iterator = near.iterator_jk1svi_k$();
    if (!iterator.hasNext_bitz1p_k$())
      throw NoSuchElementException_init_$Create$();
    var maxValue = iterator.next_20eer_k$().p_1.get_6bo4tg_k$('story:i');
    while (iterator.hasNext_bitz1p_k$()) {
      var v = iterator.next_20eer_k$().p_1.get_6bo4tg_k$('story:i');
      if (compareTo(maxValue, v) < 0) {
        maxValue = v;
      }
    }
    // Inline function 'kotlin.Long.div' call
    var this_0 = maxValue;
    var tmp$ret$8 = divide(this_0, fromInt(4));
    tmp_1 = coerceAtMost_0(convertToInt(tmp$ret$8), 6);
  }
  var story = tmp_1;
  return coerceAtLeast(((base - 1 | 0) + this.map_1.districts_1.get_c1px32_k$(this.map_1.districtAt_cjcich_k$(x, y)).delta_1 | 0) + story | 0, 1);
};
protoOf(World).bossSpot_8wnoru_k$ = function (m) {
  var tmp0 = m.goals_1;
  var tmp$ret$0;
  $l$block: {
    // Inline function 'kotlin.collections.firstOrNull' call
    var _iterator__ex2g4s = tmp0.iterator_jk1svi_k$();
    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
      var element = _iterator__ex2g4s.next_20eer_k$();
      if (element.kind_1 === 'district') {
        tmp$ret$0 = element;
        break $l$block;
      }
    }
    tmp$ret$0 = null;
  }
  var tmp0_safe_receiver = tmp$ret$0;
  var tmp1_safe_receiver = tmp0_safe_receiver == null ? null : tmp0_safe_receiver.target_1;
  var tmp2_elvis_lhs = tmp1_safe_receiver == null ? null : toIntOrNull(tmp1_safe_receiver);
  var tmp;
  if (tmp2_elvis_lhs == null) {
    switch (m.key_1) {
      case 'c4':
        tmp = 1;
        break;
      case 'c8':
        tmp = 3;
        break;
      default:
        tmp = 2;
        break;
    }
  } else {
    tmp = tmp2_elvis_lhs;
  }
  var d = this.map_1.districts_1.get_c1px32_k$(tmp);
  return this.map_1.free_f09nf8_k$(d.x_1 - 300, d.y_1 + 1150);
};
protoOf(World).snapshots_czmxxl_k$ = function (dt) {
  var out = LinkedHashMap_init_$Create$();
  var _iterator__ex2g4s = this.players_1.get_values_ksazhn_k$().iterator_jk1svi_k$();
  while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
    var pl = _iterator__ex2g4s.next_20eer_k$();
    pl.profileT_1 = pl.profileT_1 - dt;
    var sendProfile = !(pl.p_1.version_1 === pl.sentVersion_1) && pl.profileT_1 <= 0;
    if (sendProfile) {
      pl.sentVersion_1 = pl.p_1.version_1;
      pl.profileT_1 = 0.5;
    }
    var tmp2 = pl.get_id_kntnx8_k$();
    // Inline function 'kotlin.collections.set' call
    var value = this.snapshot_z3aknd_k$(pl, sendProfile);
    out.put_4fpzoq_k$(tmp2, value);
  }
  this.events_1.clear_j9egeb_k$();
  return out;
};
protoOf(World).tension_swwbts_k$ = function (me) {
  var t = 0.0;
  var _iterator__ex2g4s = this.enemies_1.iterator_jk1svi_k$();
  $l$loop: while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
    var e = _iterator__ex2g4s.next_20eer_k$();
    if (e.get_dead_woknfx_k$())
      continue $l$loop;
    var d = dist(this, e.x_1, e.y_1, me.x_1, me.y_1);
    if (d < 800)
      t = t + (e.k_1.brain_1.equals(Brain_BOSS_getInstance()) ? 0.55 : !(e.mod_1 === 0) || e.k_1.brain_1.equals(Brain_TANK_getInstance()) ? 0.13 : 0.085) * (1 - d / 900);
  }
  if (!(this.horde_1 == null) && dist(this, ensureNotNull(this.horde_1).x_1, ensureNotNull(this.horde_1).y_1, me.x_1, me.y_1) < 1600)
    t = t + 0.25;
  // Inline function 'kotlin.math.min' call
  var b = t + (me.get_alive_iooomc_k$() ? 0.25 * (1 - me.hp_1 / me.p_1.maxHp_1pq170_k$()) * (t > 0.05 ? 1 : 0) : 0.3);
  return Math.min(1.0, b);
};
protoOf(World).snapshot_z3aknd_k$ = function (me, withProfile) {
  return json(World$snapshot$lambda(this, me, withProfile));
};
function catalogJson() {
  return Catalog_getInstance().toJson_edh1bx_k$();
}
function mapJson() {
  return City_getInstance().get_map_18j0ul_k$().toJson_edh1bx_k$();
}
function routeOf(x1, y1, x2, y2) {
  var w = City_getInstance().get_map_18j0ul_k$().walk_qzjlap_k$(x1, y1, x2, y2, 60000);
  var out = new Float64Array(imul_0(w.get_size_woubt6_k$(), 2));
  // Inline function 'kotlin.collections.forEachIndexed' call
  var index = 0;
  var _iterator__ex2g4s = w.iterator_jk1svi_k$();
  while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
    var item = _iterator__ex2g4s.next_20eer_k$();
    var _unary__edvuaz = index;
    index = _unary__edvuaz + 1 | 0;
    var i = checkIndexOverflow(_unary__edvuaz);
    out[imul_0(i, 2)] = item[0];
    out[imul_0(i, 2) + 1 | 0] = item[1];
  }
  return out;
}
function noiseAt(x, y, size, s) {
  return City_getInstance().get_map_18j0ul_k$().noise_unwkus_k$(x, y, size, s);
}
function LocalWorld$act$lambda($r) {
  return function ($this$json) {
    $this$json.b_ax0pod_k$('ok', $r.ok_1);
    $this$json.s_phix99_k$('message', $r.message_1);
    return Unit_instance;
  };
}
function LocalWorld$save$lambda$lambda(this$0) {
  return function ($this$obj) {
    // Inline function 'kotlin.collections.forEach' call
    // Inline function 'kotlin.collections.iterator' call
    var _iterator__ex2g4s = this$0.profile_1.nums_1.get_entries_p20ztl_k$().iterator_jk1svi_k$();
    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
      var element = _iterator__ex2g4s.next_20eer_k$();
      // Inline function 'kotlin.collections.component1' call
      var k = element.get_key_18j28a_k$();
      // Inline function 'kotlin.collections.component2' call
      var v = element.get_value_j01efc_k$();
      $this$obj.n_vexftd_k$(k, v);
    }
    return Unit_instance;
  };
}
function LocalWorld$save$lambda$lambda_0(this$0) {
  return function ($this$obj) {
    // Inline function 'kotlin.collections.forEach' call
    // Inline function 'kotlin.collections.iterator' call
    var _iterator__ex2g4s = this$0.profile_1.texts_1.get_entries_p20ztl_k$().iterator_jk1svi_k$();
    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
      var element = _iterator__ex2g4s.next_20eer_k$();
      // Inline function 'kotlin.collections.component1' call
      var k = element.get_key_18j28a_k$();
      // Inline function 'kotlin.collections.component2' call
      var v = element.get_value_j01efc_k$();
      $this$obj.s_phix99_k$(k, v);
    }
    return Unit_instance;
  };
}
function LocalWorld$save$lambda(this$0) {
  return function ($this$json) {
    $this$json.key_2cdf3v_k$('n');
    $this$json.obj_rq38ps_k$(LocalWorld$save$lambda$lambda(this$0));
    $this$json.key_2cdf3v_k$('s');
    $this$json.obj_rq38ps_k$(LocalWorld$save$lambda$lambda_0(this$0));
    return Unit_instance;
  };
}
function LocalWorld(id, name, nowMs, seed) {
  this.profile_1 = Companion_instance_9.fresh_e0bazy_k$(id, name);
  this.world_1 = new World(numberToLong(nowMs), seed);
}
protoOf(LocalWorld).loadNumber = function (k, v) {
  var tmp0 = this.profile_1.nums_1;
  // Inline function 'kotlin.collections.set' call
  var value = numberToLong(v);
  tmp0.put_4fpzoq_k$(k, value);
};
protoOf(LocalWorld).loadText = function (k, v) {
  // Inline function 'kotlin.collections.set' call
  this.profile_1.texts_1.put_4fpzoq_k$(k, v);
};
protoOf(LocalWorld).start = function () {
  this.world_1.join_c5b838_k$(this.profile_1);
};
protoOf(LocalWorld).command = function (cmd) {
  return this.world_1.command_vo49vf_k$(this.profile_1.id_1, cmd);
};
protoOf(LocalWorld).tick = function (dt, nowMs) {
  return this.world_1.tick_zc79tj_k$(dt, numberToLong(nowMs));
};
protoOf(LocalWorld).snapshot = function (dt) {
  var tmp0_elvis_lhs = this.world_1.snapshots_czmxxl_k$(dt).get_wei43m_k$(this.profile_1.id_1);
  return tmp0_elvis_lhs == null ? '{}' : tmp0_elvis_lhs;
};
protoOf(LocalWorld).act = function (action, arg, arg2) {
  var r = Rules_instance.act_fgbggu_k$(this.profile_1, action, arg, arg2);
  return json(LocalWorld$act$lambda(r));
};
protoOf(LocalWorld).profileJson = function () {
  return this.profile_1.toJson_edh1bx_k$();
};
protoOf(LocalWorld).save = function () {
  return json(LocalWorld$save$lambda(this));
};
//region block: post-declaration
protoOf(InternalHashMap).containsAllEntries_m9iqdx_k$ = containsAllEntries;
//endregion
//region block: init
Companion_instance = new Companion();
Unit_instance = new Unit();
Companion_instance_2 = new Companion_2();
Companion_instance_3 = new Companion_3();
Companion_instance_4 = new Companion_4();
Companion_instance_5 = new Companion_5();
EmptyIterator_instance = new EmptyIterator();
Companion_instance_8 = new Companion_8();
UNINITIALIZED_VALUE_instance = new UNINITIALIZED_VALUE();
Companion_instance_9 = new Companion_9();
Rules_instance = new Rules();
Balance_instance = new Balance();
//endregion
//region block: exports
export {
  catalogJson as catalogJson,
  mapJson as mapJson,
  routeOf as routeOf,
  noiseAt as noiseAt,
  LocalWorld as LocalWorld,
};
//endregion
