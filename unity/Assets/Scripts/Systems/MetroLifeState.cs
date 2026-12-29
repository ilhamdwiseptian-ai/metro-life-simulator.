using System;
using UnityEngine;

namespace MetroLife
{
    [Serializable]
    public sealed class MetroLifeState
    {
        public int schemaVersion = 1;
        public long cash = 2500000;
        [Range(0, 100)] public float hunger = 82f;
        [Range(0, 100)] public float energy = 94f;
        [Range(0, 100)] public float hygiene = 76f;
        public int day = 1;
        public int hour = 8;
        public int minute = 30;
        public string[] inventory = Array.Empty<string>();
        public string[] properties = Array.Empty<string>();
        public string[] businesses = Array.Empty<string>();
        public long loanBalance;
    }

    public sealed class MetroLifeStateController : MonoBehaviour
    {
        public MetroLifeState State { get; private set; } = new MetroLifeState();
        public void AddCash(long amount) => State.cash = Math.Max(0, State.cash + amount);
        public bool TrySpend(long amount)
        {
            if (amount < 0 || State.cash < amount) return false;
            State.cash -= amount;
            return true;
        }
        public void Restore(MetroLifeState data)
        {
            if (data == null) return;
            State = data;
            State.schemaVersion = Math.Max(1, State.schemaVersion);
        }
    }
}
