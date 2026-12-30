"""PB1 identity records, including independent byte-level checks of extension fields."""

import json
from pathlib import Path

import pytest

import pbcode

AT = "1970-01-01T00:00:00+08:00"


def test_shared_replay_vectors():
    path = Path(__file__).resolve().parents[2] / "test" / "replay.json"
    vectors = json.loads(path.read_text(encoding="utf-8"))
    assert {v["record"]["method"] for v in vectors} == set(pbcode.METHOD_ID)
    for v in vectors:
        assert pbcode.pack(v["record"]) == v["code"]
        assert pbcode.unpack(pbcode.format(v["code"]).lower()) == v["record"]


def test_legacy_year_outside_replay_format():
    code = pbcode.encode({"method": "xiaoliuren", "time": {"y": 0, "mo": 2, "d": 29}})
    assert pbcode.decode(code)["cast"]["time"]["y"] == 0
    with pytest.raises(pbcode.CastCodeError) as exc:
        pbcode.unpack(code)
    assert exc.value.code == "time"


def test_nested_she_hai_is_not_silently_ignored_by_encode():
    cast = {"method": "liuren", "time": {"y": 2026, "mo": 1, "d": 1},
            "overrides": {"sheHai": "tanyuan"}}
    with pytest.raises(pbcode.CastCodeError) as exc:
        pbcode.encode(cast)
    assert exc.value.code == "overrides"


@pytest.mark.parametrize("method, params, hex_bytes", [
    ("liuren", {"sheHai": "tanyuan"}, "000103 010100 090101"),
    ("bazi", {"gender": "male", "dayBoundary": "00:00"}, "000104 010100 070101 0a0101"),
    ("ziwei", {"gender": "female"}, "000105 010100 070102"),
    ("qimen", {}, "000106 010100"),
    ("liuyao", {"lines": [9, 8, 7, 6, 8, 9]}, "000107 010100 0806090807060809"),
])
def test_wire_identity(method, params, hex_bytes):
    record = {"at": AT, "method": method, **params}
    code = pbcode.pack(record)
    assert bytes(pbcode._text_to_bytes(code)) == bytes.fromhex(hex_bytes)
    assert pbcode.unpack(code) == record
    cast = pbcode.decode(code)["cast"]
    assert pbcode.from_scene(pbcode.to_scene(cast)) == cast
    annotated = pbcode.encode(dict(cast, question="问事", tags=["学业"], accuracy="符合"))
    assert pbcode.identity_of(annotated) == code
    assert pbcode.unpack(annotated) == record


@pytest.mark.parametrize("method, params", [
    ("bazi", {"dayBoundary": "23:00"}),
    ("liuren", {"sheHai": "pb", "overrides": {"hourBranch": None}}),
])
def test_omit_defaults(method, params):
    record = {"at": AT, "method": method}
    assert pbcode.pack({**record, **params}) == pbcode.pack(record)
    assert pbcode.unpack(pbcode.pack({**record, **params})) == record


@pytest.mark.parametrize("at", [
    "0001-01-01T00:00:00+18:00", "9999-12-31T23:59:59-18:00",
    "2000-02-29T23:59:59Z", "2000-02-29T23:59:59-00:30",
])
def test_wall_time_and_zero_numbers(at):
    record = {"at": at, "method": "meihua", "numbers": [0, 1, 2**53 - 1]}
    assert pbcode.unpack(pbcode.pack(record)) == dict(record, at=at.replace("Z", "+00:00"))


@pytest.mark.parametrize("at", [
    None, 0, "", "2024-02-29", "0000-01-01T00:00:00Z", "1900-02-29T00:00:00Z",
    "2023-01-01T24:00:00Z", "2023-01-01T00:00:60Z", "２０２３-01-01T00:00:00Z",
    "2023-01-01 00:00:00Z", "2023-01-01T00:00:00Z\n",
    *["2023-01-01T00:00:00" + zone for zone in ("", ".0Z", "z", "+1800", "-00:00", "+18:01", "-19:00", "+01:60")],
])
def test_bad_at(at):
    with pytest.raises(pbcode.CastCodeError):
        pbcode.pack({"method": "qimen", "at": at})


@pytest.mark.parametrize("method, params", [
    ("ziwei", {}), ("bazi", {"gender": None}), ("bazi", {"gender": []}),
    ("bazi", {"dayBoundary": "midnight"}), ("bazi", {"dayBoundary": None}),
    ("qimen", {"gender": "male"}), ("qimen", {"dayBoundary": "23:00"}),
    ("qimen", {"lines": [6] * 6}), ("qimen", {"sheHai": "pb"}),
    ("liuyao", {}), ("liuyao", {"lines": [6] * 5}), ("liuyao", {"lines": [9] * 7}),
    ("liuyao", {"lines": [9] * 5 + ["8"]}), ("liuyao", {"lines": [9] * 5 + [10]}),
    ("liuren", {"sheHai": ""}), ("liuren", {"overrides": {"sheHai": "tanyuan"}}),
    ("liuren", {"overrides": {"nobleMode": False}}), ("liuren", {"overrides": {"hourBranch": "甲"}}),
    ("liuren", {"overrides": {"other": None}}), ("liuren", {"overrides": []}),
    *[("liuren", {"longitude": x}) for x in (0.001, "12", True, 181, None, float("nan"), float("inf"))],
    *[("xiaoliuren", {"numbers": [1, x, 3]}) for x in (-1, "2", 2.5, 2.0, True, None, 2**53)],
    *[("qimen", {key: None}) for key in ("question", "tags", "accuracy", "time", "offset", "unknown")],
])
def test_reject_invalid_record_fields(method, params):
    with pytest.raises(pbcode.CastCodeError):
        pbcode.pack({"method": method, "at": AT, **params})


@pytest.mark.parametrize("stream", [
    "000105 010100", "000107 010100", "000106 010100 070101",
    "000105 010100 070100", "000104 010100 070103", "000104 010100 07020101",
    "000107 010100 08050606060606", "000107 010100 0806050606060606",
    "000103 010100 090100", "000103 010100 090102", "000104 010100 0a0100",
])
def test_bad_wire_fields(stream):
    with pytest.raises(pbcode.CastCodeError):
        pbcode.unpack(pbcode._bytes_to_text(bytes.fromhex(stream)))
